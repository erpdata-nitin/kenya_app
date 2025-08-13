# Copyright (c) 2025, Nitin Yadav and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import getdate
import requests
from requests.auth import HTTPBasicAuth
from datetime import datetime, timedelta
import json

from datetime import datetime
import requests
import frappe
from frappe.model.document import Document


class BiometricSync(Document):
    @frappe.whitelist()
    def sync_biometric_logs(self):
        try:
            base_url = self.url.rstrip("/")
            username = self.username
            password = self.password

            # Step 1: Authenticate
            auth_url = f"{base_url}/api-token-auth/"
            auth_payload = {
                "username": username,
                "password": password
            }
            auth_response = requests.post(auth_url, json=auth_payload, timeout=10)
            if auth_response.status_code != 200:
                frappe.throw(f"Authentication failed: {auth_response.text}")

            token = auth_response.json().get("token")
            if not token:
                frappe.throw("No token received from server.")

            # Step 2: Prepare query params
            params = {}
            if self.from_date and self.to_date:
                from_dt = getdate(self.from_date).strftime("%Y-%m-%d")
                to_dt = getdate(self.to_date).strftime("%Y-%m-%d")

                params["start_time"] = f"{from_dt} 00:00:00"
                params["end_time"] = f"{to_dt} 23:59:59"

            transactions_url = f"{base_url}/iclock/api/transactions/"
            headers = {
                "Authorization": f"Token {token}",
                "Content-Type": "application/json"
            }

            txn_response = requests.get(transactions_url, headers=headers, params=params, timeout=15)
            if txn_response.status_code != 200:
                frappe.throw(f"Transaction fetch failed: {txn_response.text}")

            transactions = txn_response.json().get('data', [])
            inserted_count = 0
            
            for txn in transactions:
                employee = frappe.get_value(
                    "Employee",
                    {
                        'attendance_device_id': txn.get('emp_code'),
                    },
                    ["attendance_device_id", "name", "first_name", "last_name"]
                )

                employee = employee[1]
                time = txn.get('punch_time')
                log_type = "IN" if txn.get('punch_state_display') == "Check In" else "OUT"
                verify_type_display = txn.get('verify_type_display')
                device_id = txn.get("terminal_sn")

                exists = frappe.db.exists(
                    "Employee Checkin",
                    {
                        "employee": employee,
                        "time": time,
                        "log_type": log_type,
                        "device_id": device_id,
                    }
                )

                if not exists:
                    doc = frappe.get_doc({
                        "doctype": "Employee Checkin",
                        "employee": employee,
                        "time": time,
                        "log_type": log_type,
                        "device_id": device_id,
                    })

                    doc.insert(ignore_permissions=True)
                    inserted_count += 1

            frappe.db.commit()

            if inserted_count == 0:
                return f"Records are already exist."

            return f"Inserted {inserted_count} new check-in records out of {len(transactions)} fetched."

        except requests.exceptions.RequestException as e:
            frappe.throw(f"Network error: {str(e)}")
        except Exception as e:
            frappe.throw(f"Error: {str(e)}")
