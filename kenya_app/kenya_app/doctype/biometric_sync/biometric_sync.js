// Copyright (c) 2025, Nitin Yadav and contributors
// For license information, please see license.txt

frappe.ui.form.on("Biometric Sync", {
    onload: function(frm) {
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
                        frappe.msgprint(__('No response from server.'));
                    }
                },
                error: function(err) {
                    frappe.msgprint({
                        title: __('Error'),
                        message: __('An error occurred while syncing.'),
                        indicator: 'red'
                    });
                    console.error(err);
                }
            });
        });
    }
});
