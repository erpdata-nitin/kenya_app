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
            console.log(frm.doc);

            frappe.call({
                method: "sync_biometric_logs",
                doc: frm.doc,
                freeze: true,
                freeze_message: __("Syncing biometric logs..."),
                callback: function(r) {
                    if (r && r.message) {
                        console.log(r.message);
                        console.log(frm.doc);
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




// frappe.ui.form.on("Biometric Sync", {
//     refresh: function(frm) {
//         frm.add_custom_button(__('Sync Data'), function() {
//             // Validate authentication fields based on auth_type
//             let auth_type = frm.doc.auth_type;
//             if (auth_type === "basic" && (!frm.doc.username || !frm.doc.password)) {
//                 frappe.msgprint(__('Please provide both username and password for Basic Authentication.'));
//                 return;
//             }
//             if (auth_type === "bearer" && !frm.doc.token) {
//                 frappe.msgprint(__('Please provide a token for Bearer Authentication.'));
//                 return;
//             }

//             frappe.call({
//                 method: "kenya_app.kenya_app.doctype.biometric_sync.biometric_sync.sync_biometric_logs",
//                 args: {
//                     url: frm.doc.url,
//                     date: frm.doc.date,
//                     auth_type: frm.doc.auth_type,
//                     username: frm.doc.username,
//                     password: frm.doc.password,
//                     token: frm.doc.token
//                 },
//                 freeze: true,
//                 freeze_message: "Syncing biometric logs...",
//                 callback: function(r) {
//                     if (r && r.message) {
//                         frappe.msgprint(r.message);
//                     } else {
//                         frappe.msgprint(__('No response from server.'));
//                     }
//                 },
//                 error: function(err) {
//                     frappe.msgprint(__('An unexpected error occurred while syncing.'));
//                     console.error(err);
//                 }
//             });
//         });
//     }
// });