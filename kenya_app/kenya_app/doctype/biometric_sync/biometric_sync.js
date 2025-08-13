// Copyright (c) 2025, Nitin Yadav and contributors
// For license information, please see license.txt

frappe.ui.form.on("Biometric Sync", {
    onload: function(frm) {
        let today = frappe.datetime.get_today();
        if (!frm.doc.from_date) {
            frm.set_value("from_date", today);
        }
        if (!frm.doc.to_date) {
            frm.set_value("to_date", today);
        }

        frappe.call({
            method: "frappe.client.get_list",
            args: {
                doctype: "Company",
                fields: ["name"],
            },
            callback: function(r) {
                if (r.message && r.message.length === 1) {
                    frm.set_value("company", r.message[0].name);
                }
            }
        });
    },

    refresh: function(frm) {
        frm.add_custom_button(__('Sync Data'), function() {
            if (!frm.doc.url || !frm.doc.username || !frm.doc.password) {
                frappe.msgprint(__('Please provide URL, Username, and Password.'));
                return;
            }

            let from_date = frm.doc.from_date;
            let to_date = frm.doc.to_date;
            let today = frappe.datetime.get_today();
            if (from_date && to_date) {
                if (from_date > to_date) {
                    frappe.throw(__('From Date cannot be after To Date.'));
                }
                if (from_date > today || to_date > today) {
                    frappe.throw(__('Dates cannot be in the future.'));
                }
            }

            frappe.call({
                method: "sync_biometric_logs",
                doc: frm.doc,
                freeze: true,
                freeze_message: __("Syncing biometric logs..."),
                callback: function(r) {
                    if (r && r.message) {
                        frappe.msgprint({
                            title: __('Sync Result'),
                            message: r.message,
                            indicator: 'green'
                        });
                    } else {
                        frappe.msgprint(__('No data received from biometric device.'));
                    }
                },
                error: function() {
                    frappe.msgprint({
                        title: __('Error'),
                        message: __('Unable to sync biometric data. Please try again later.'),
                        indicator: 'red'
                    });
                }
            });
        });
    }
});
