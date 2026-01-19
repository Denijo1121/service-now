// State Management
let currentState = {
    category: null,
    step: 'init',
    history: []
};

// DOM Elements
const heroSection = document.getElementById('hero-section');
const categoryGrid = document.getElementById('category-section');
const chatInterface = document.getElementById('chat-section');
const chatHistory = document.getElementById('chat-history');
const chatOptions = document.getElementById('chat-options');
const chatCategoryTitle = document.getElementById('chat-category-title');
const userInput = document.getElementById('user-input');

// Decision Tree Data
const decisionTree = {
    'IT': {
        init: {
            message: "Hello! I'm here to help with your IT request. What do you need assistance with today?",
            options: [
                { label: "Access Request", next: 'access_type' },
                { label: "Password Reset", next: 'password_check' },
                { label: "System Issue (Slow PC, WiFi, etc.)", next: 'system_issue_type' },
                { label: "Citrix Issue", next: 'citrix_check' },
                { label: "Report an Issue", next: 'issue_type' }
            ]
        },
        access_type: {
            message: "What type of access do you need?",
            options: [
                { label: "SharePoint Site", next: 'sharepoint_check' },
                { label: "Shared Folder / Drive", next: 'folder_check' },
                { label: "Distribution List (DL)", next: 'dl_check' },
                { label: "Shared Mailbox", next: 'mailbox_check' },
                { label: "Application Access", next: 'app_access' },
                { label: "Network/IP Address", next: 'ip_address' }
            ]
        },
        // SharePoint & Folder Logic
        sharepoint_check: {
            message: "Is this the first time you are requesting access to this SharePoint site?",
            options: [
                { label: "Yes, First Time", next: 'sharepoint_template' },
                { label: "No, Issue/Modification", next: 'incident_collect_contact' }
            ]
        },
        sharepoint_template: {
            message: "Please use the SharePoint Access Request form for new access.",
            template: {
                title: "SharePoint Access Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        folder_check: {
            message: "Is this the first time you are requesting access to this Shared Folder?",
            options: [
                { label: "Yes, First Time", next: 'folder_template' },
                { label: "No, Issue/Modification", next: 'incident_collect_contact' }
            ]
        },
        folder_template: {
            message: "Please use the Shared Folder Access form.",
            template: {
                title: "Shared Folder Access Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },

        // Incident Data Collection Flow
        incident_collect_contact: {
            message: "Since this is an issue/modification, we need to create an Incident ticket. First, how should we contact you?",
            options: [
                { label: "Phone", next: 'incident_collect_location' },
                { label: "Teams", next: 'incident_collect_location' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        incident_collect_location: {
            message: "Great. What is your current work location?",
            options: [
                { label: "Office (HQ)", next: 'incident_collect_shift' },
                { label: "Remote/Home", next: 'incident_collect_shift' },
                { label: "Other Site", next: 'incident_collect_shift' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        incident_collect_shift: {
            message: "What is your shift time?",
            options: [
                { label: "Morning (9-5)", next: 'incident_collect_availability' },
                { label: "Evening/Night", next: 'incident_collect_availability' },
                { label: "Flexible", next: 'incident_collect_availability' }
            ]
        },
        incident_collect_availability: {
            message: "Please specify your available time range (e.g. 10 AM - 2 PM).",
            isInputStep: true,
            next: 'incident_collect_device'
        },
        incident_collect_device: {
            message: "Finally, what is your Device Name? (Optional, you can say 'Skip')",
            isInputStep: true,
            next: 'incident_review'
        },
        incident_review: {
            message: "Thank you. I have all the details. I am creating your Incident ticket now... <br><br><b>Incident INC002394 has been created.</b>",
            options: [
                { label: "Done", action: 'reset' }
            ]
        },

        // Citrix Flow
        citrix_check: {
            message: "What is the issue with your Citrix session?",
            options: [
                { label: "Session Hung/Frozen", next: 'citrix_clear' },
                { label: "Cannot Login", next: 'issue_type' }
            ]
        },
        citrix_clear: {
            message: "I am communicating with the Citrix XenDesk server to clear your session... <br><br><b>Done!</b> Your hung session has been successfully closed. Please try logging in again in 1 minute.",
            options: [
                { label: "It works now, thanks!", action: 'reset' },
                { label: "Still having issues", next: 'issue_type' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        // Password Flow
        password_check: {
            message: "Is this for a personal account or a shared/test account?",
            options: [
                { label: "My Account", next: 'password_environment' },
                { label: "Shared/Test Account", next: 'password_shared' }
            ]
        },
        password_shared: {
            message: "For shared or test accounts, please submit a ticket directly so our team can verify ownership.",
            template: {
                title: "Account Management Ticket",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        password_environment: {
            message: "Are you currently using a CRLM device and connected to the CRL network?",
            options: [
                { label: "Yes, I am", next: 'password_crlm' },
                { label: "No (Remote/Home)", next: 'password_remote' }
            ]
        },
        password_crlm: {
            message: "Please press <b>Ctrl + Alt + Delete</b> on your keyboard and select 'Change Password'. Follow the prompts to reset it.",
            options: [
                { label: "Solved", action: 'reset' },
                { label: "Still need help", next: 'password_trouble' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        password_remote: {
            message: "Since you are remote, please visit <b>password.nddd.com</b> to reset your password.",
            options: [
                { label: "Link didn't work", next: 'password_trouble' },
                { label: "Thanks, I'll try that", action: 'reset' }
            ]
        },
        password_trouble: {
            message: "I understand you're still having trouble. Please create a support ticket below.",
            template: {
                title: "Password Reset Issue",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        // IP Flow
        ip_address: {
            message: "For IP Address or Network access, do you need a static IP or general VPN access?",
            options: [
                { label: "New Static IP", next: 'static_ip_request' },
                { label: "VPN Access", next: 'vpn_request' }
            ]
        },
        static_ip_request: {
            message: "Please use the Network Configuration Request form for new IP allocations.",
            template: {
                title: "Network Configuration Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        vpn_request: {
            message: "You can request VPN access here.",
            template: {
                title: "Remote Access (VPN) Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path><path d="M12 6a6 6 0 1 0 6 6 6 6 0 0 0-6-6z"></path></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        // Email & DL Logic
        email_check: {
            message: "To route this correctly (Service Request vs Incident), is this regarding a **Distribution List (DL)** or your **Personal Email**?",
            options: [
                { label: "Distribution List", next: 'dl_check' },
                { label: "Personal Email", next: 'email_personal_options' }
            ]
        },
        email_personal_options: {
            message: "For personal email changes (e.g. Name Change, Alias), please use the Account Modification Request.",
            template: {
                title: "Email/Account Modification Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        dl_check: {
            message: "Is this for a new Distribution List (Service Request) or to modify an existing one (Change/Incident)?",
            options: [
                { label: "New DL", next: 'dl_new_suggestion' },
                { label: "Modify Existing", next: 'dl_modify_suggestion' }
            ]
        },
        dl_new_suggestion: {
            message: "Great! We have a specific template for creating new Distribution Lists. Please use this form for faster processing.",
            template: {
                title: "New Distribution List Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 21H7C4 21 2 19 2 16V8C2 5 4 3 7 3H17C20 3 22 5 22 8V16C22 19 20 21 17 21Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 11V16" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 12H16" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        dl_modify_suggestion: {
            message: "Modification requests are handled as incidents.",
            options: [
                { label: "Proceed to Ticket", next: 'incident_collect_contact' }
            ]
        },
        issue_type: {
            message: "I can help with that. Is this preventing you from working right now?",
            options: [
                { label: "Yes, it's critical", next: 'incident_critical' },
                { label: "No, I can work around it", next: 'support_options' }
            ]
        },
        incident_critical: {
            message: "Since this is critical, please create an Incident immediately. This will alert our on-call team.",
            template: {
                title: "Report Critical Incident",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        support_options: {
            message: "How would you like to proceed? You can chat with a live agent immediately or create a ticket for later.",
            options: [
                { label: "Connect to Agent", next: 'live_agent_connect' },
                { label: "Create Ticket", next: 'general_incident' }
            ]
        },
        live_agent_connect: {
            message: "I am connecting you to the next available agent. Current wait time is approx. 2 minutes...",
            options: [
                { label: "Cancel Chat", action: 'reset' }
            ]
        },
        // Remote Access Logic (Specific Check)
        remote_access_check: {
            message: "Regarding this remote computer/access: Is this the **first time** you are trying to access it (New Request), or is it **not working** (Incident)?",
            options: [
                { label: "First Time / New Access", next: 'remote_access_template' },
                { label: "Not Working / Issue", next: 'incident_collect_contact' }
            ]
        },
        remote_access_template: {
            message: "Please use the Remote Access Request form.",
            template: {
                title: "Remote Access Request",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path><path d="M12 6a6 6 0 1 0 6 6 6 6 0 0 0-6-6z"></path></svg>`,
                link: '#'
            },
            options: [
                { label: "Create Default Request instead", next: 'general_incident' },
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },
        general_incident: {
            message: "You can submit a standard incident ticket using this form:",
            template: {
                title: "Report an Issue",
                icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        },

        // Smart Self-Help (Teams & Outlook)
        teams_check: {
            message: "I can help with Microsoft Teams. Is the app crashing/slow, or is it a login issue?",
            options: [
                { label: "App Crashing / Slow", next: 'teams_repair' },
                { label: "Login Issue", next: 'password_check' },
                { label: "New Team Request", next: 'general_incident' }
            ]
        },
        teams_repair: {
            message: "<b>AI Suggestion:</b> Most Teams issues are resolved by resetting the app cache.<br><br>Please try this:<br>1. Go to <b>Windows Settings</b> > <b>Apps</b> > <b>Installed Apps</b>.<br>2. Find <b>Microsoft Teams</b> > Click the <b>...</b> menu > <b>Advanced options</b>.<br>3. Scroll down and click <b>Repair</b>. If that doesn't help, click <b>Reset</b>.<br><br><b>Did this solve your issue?</b>",
            options: [
                { label: "Yes, it's fixed!", next: 'troubleshoot_success' },
                { label: "No, still broken", next: 'troubleshoot_fail' }
            ]
        },
        outlook_check: {
            message: "For Outlook, are you having trouble sending emails or is the app not opening?",
            options: [
                { label: "App Not Opening/Crashing", next: 'outlook_repair' },
                { label: "Cannot Send Email", next: 'issue_type' },
                { label: "Need Shared Mailbox", next: 'mailbox_check' }
            ]
        },
        outlook_repair: {
            message: "<b>AI Suggestion:</b> Let's try opening Outlook in Safe Mode.<br><br>1. Press <b>Windows + R</b> key.<br>2. Type <code>outlook.exe /safe</code> and press Enter.<br><br><b>Did Outlook open successfully?</b>",
            options: [
                { label: "Yes, it works", next: 'troubleshoot_success' },
                { label: "No, didn't work", next: 'troubleshoot_fail' }
            ]
        },
        troubleshoot_success: {
            message: "Great! I'm glad I could help you resolve that yourself.",
            options: [
                { label: "Have another question?", action: 'reset' },
                { label: "I'm done, thanks", action: 'reset' }
            ]
        },
        troubleshoot_fail: {
            message: "I see. Since the quick fix didn't work, let's get you to a specialist.",
            options: [
                { label: "Connect to Agent", next: 'live_agent_connect' },
                { label: "Create Ticket", next: 'general_incident' }
            ]
        },

        // System-Level Troubleshooting
        system_issue_type: {
            message: "I can help you troubleshoot common system issues. What's happening?",
            options: [
                { label: "Computer is Slow/Freezing", next: 'performance_issue' },
                { label: "WiFi/Network Problem", next: 'network_issue' },
                { label: "Printer Not Working", next: 'printer_issue' },
                { label: "No Sound/Audio", next: 'audio_issue' },
                { label: "Display/Monitor Problem", next: 'display_issue' },
                { label: "Browser Not Working", next: 'browser_issue' },
                { label: "Other System Issue", next: 'issue_type' }
            ]
        },

        // Performance Issues
        performance_issue: {
            message: "<b>AI Suggestion:</b> Let's try some quick performance fixes.<br><br><b>Step 1: Restart Your Computer</b><br>Many performance issues are resolved with a simple restart. Have you tried restarting?<br><br>If already restarted, try this:<br>1. Press <b>Ctrl + Shift + Esc</b> to open Task Manager.<br>2. Check the <b>Performance</b> tab to see if CPU/Memory is high.<br>3. If high, go to <b>Processes</b> tab and close any unnecessary apps.<br><br><b>Did this improve performance?</b>",
            options: [
                { label: "Yes, it's faster now!", next: 'troubleshoot_success' },
                { label: "Still slow", next: 'performance_advanced' }
            ]
        },
        performance_advanced: {
            message: "Let's try clearing temporary files:<br><br>1. Press <b>Windows + R</b><br>2. Type <code>%temp%</code> and press Enter<br>3. Select all files (Ctrl+A) and delete them<br>4. Empty Recycle Bin<br>5. Restart your computer<br><br><b>Did this help?</b>",
            options: [
                { label: "Yes, working better", next: 'troubleshoot_success' },
                { label: "No, still slow", next: 'troubleshoot_fail' }
            ]
        },

        // Network Issues
        network_issue: {
            message: "<b>AI Suggestion:</b> Let's troubleshoot your network connection.<br><br><b>Quick Fix:</b><br>1. Turn <b>WiFi OFF</b> then back <b>ON</b> from system tray<br>2. If still not working, restart your router (unplug for 30 seconds)<br><br>Advanced fix:<br>1. Right-click <b>WiFi icon</b> > Open Network Settings<br>2. Click <b>Network Troubleshooter</b> and follow prompts<br><br>OR run this command:<br>1. Press <b>Windows + R</b><br>2. Type <code>cmd</code> and press Enter<br>3. Type <code>ipconfig /flushdns</code> and press Enter<br><br><b>Did this fix your connection?</b>",
            options: [
                { label: "Yes, connected now!", next: 'troubleshoot_success' },
                { label: "Still not working", next: 'troubleshoot_fail' }
            ]
        },

        // Printer Issues
        printer_issue: {
            message: "<b>AI Suggestion:</b> Let's get your printer working.<br><br>1. Check if printer is ON and cables are connected<br>2. Open <b>Settings</b> > <b>Devices</b> > <b>Printers & Scanners</b><br>3. Remove the printer, then <b>Add it back</b><br><br>Advanced fix:<br>1. Press <b>Windows + R</b><br>2. Type <code>services.msc</code> and press Enter<br>3. Find <b>Print Spooler</b> > Right-click > <b>Restart</b><br><br><b>Is the printer working now?</b>",
            options: [
                { label: "Yes, printing works!", next: 'troubleshoot_success' },
                { label: "Still not printing", next: 'troubleshoot_fail' }
            ]
        },

        // Audio Issues
        audio_issue: {
            message: "<b>AI Suggestion:</b> Let's restore your sound.<br><br>1. Check if volume is muted (system tray icon)<br>2. Right-click <b>Speaker icon</b> > <b>Open Sound Settings</b><br>3. Make sure correct output device is selected<br>4. Run the <b>Audio Troubleshooter</b><br><br>Advanced fix:<br>1. Right-click <b>Speaker icon</b> > <b>Sounds</b><br>2. Go to <b>Playback</b> tab<br>3. Right-click your device > <b>Set as Default</b><br><br><b>Do you have sound now?</b>",
            options: [
                { label: "Yes, audio works!", next: 'troubleshoot_success' },
                { label: "Still no sound", next: 'troubleshoot_fail' }
            ]
        },

        // Display Issues
        display_issue: {
            message: "<b>AI Suggestion:</b> Let's fix your display.<br><br>1. Check all cable connections (HDMI/DisplayPort)<br>2. Try a different cable or port if available<br>3. Press <b>Windows + P</b> to change display mode<br><br>For resolution issues:<br>1. Right-click <b>Desktop</b> > <b>Display Settings</b><br>2. Scroll to <b>Scale and Layout</b><br>3. Set recommended resolution<br><br><b>Is the display working properly?</b>",
            options: [
                { label: "Yes, display fixed!", next: 'troubleshoot_success' },
                { label: "Still having issues", next: 'troubleshoot_fail' }
            ]
        },

        // Browser Issues
        browser_issue: {
            message: "<b>AI Suggestion:</b> Let's fix your browser (Chrome/Edge/Firefox).<br><br>1. Clear cache and cookies:<br>   - Press <b>Ctrl + Shift + Delete</b><br>   - Select <b>All time</b><br>   - Check <b>Cookies</b> and <b>Cached images</b><br>   - Click <b>Clear data</b><br><br>2. Try <b>Incognito/Private mode</b> (Ctrl + Shift + N)<br><br>3. Disable extensions temporarily<br><br><b>Is the browser working now?</b>",
            options: [
                { label: "Yes, browser works!", next: 'troubleshoot_success' },
                { label: "Still broken", next: 'troubleshoot_fail' }
            ]
        }
    },
    'HR': {
        init: {
            message: "Welcome to HR Support. How can we assist you?",
            options: [
                { label: "Benefits Question", next: 'benefits' },
                { label: "Payroll Issue", next: 'payroll' },
                { label: "Onboarding", next: 'onboarding' }
            ]
        },
        benefits: {
            message: "For benefits inquiries, please check our knowledge base or open a general HR inquiry.",
            options: [
                { label: "Open General Inquiry", next: 'hr_general' }
            ]
        },
        hr_general: {
            message: "You can submit your inquiry here.",
            template: {
                title: "General HR Inquiry",
                icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
                link: '#'
            },
            options: [
                { label: "Start Over", action: 'reset' },
                { label: "Connect to Agent", next: 'live_agent_connect' }
            ]
        }
    }
};

// Keyword Mapping
const keywordMap = {
    'sharepoint': { category: 'IT', step: 'sharepoint_check' },
    'folder': { category: 'IT', step: 'folder_check' },
    'drive': { category: 'IT', step: 'folder_check' },
    'cannot access': { category: 'IT', step: 'issue_type' }, // Specific phrase for incidents
    'remote computer': { category: 'IT', step: 'remote_access_check' }, // Changed to check first
    'remote access': { category: 'IT', step: 'remote_access_check' },
    'email address': { category: 'IT', step: 'email_check' },
    'change email': { category: 'IT', step: 'email_check' },
    'modify email': { category: 'IT', step: 'email_check' },
    'teams': { category: 'IT', step: 'teams_check' },
    'microsoft teams': { category: 'IT', step: 'teams_check' },
    'outlook': { category: 'IT', step: 'outlook_check' },
    'slow computer': { category: 'IT', step: 'performance_issue' },
    'computer slow': { category: 'IT', step: 'performance_issue' },
    'pc slow': { category: 'IT', step: 'performance_issue' },
    'freezing': { category: 'IT', step: 'performance_issue' },
    'wifi': { category: 'IT', step: 'network_issue' },
    'network': { category: 'IT', step: 'network_issue' },
    'internet': { category: 'IT', step: 'network_issue' },
    'printer': { category: 'IT', step: 'printer_issue' },
    'printing': { category: 'IT', step: 'printer_issue' },
    'no sound': { category: 'IT', step: 'audio_issue' },
    'audio': { category: 'IT', step: 'audio_issue' },
    'speaker': { category: 'IT', step: 'audio_issue' },
    'display': { category: 'IT', step: 'display_issue' },
    'monitor': { category: 'IT', step: 'display_issue' },
    'screen': { category: 'IT', step: 'display_issue' },
    'browser': { category: 'IT', step: 'browser_issue' },
    'chrome': { category: 'IT', step: 'browser_issue' },
    'firefox': { category: 'IT', step: 'browser_issue' },
    'edge': { category: 'IT', step: 'browser_issue' },
    'access': { category: 'IT', step: 'access_type' },
    'citrix': { category: 'IT', step: 'citrix_check' },
    'hung': { category: 'IT', step: 'citrix_clear' },
    'frozen': { category: 'IT', step: 'citrix_clear' },
    'password': { category: 'IT', step: 'password_check' },
    'reset': { category: 'IT', step: 'password_check' },
    'ip iddress': { category: 'IT', step: 'ip_address' }, // More specific
    // 'address': { category: 'IT', step: 'ip_address' }, // REMOVED to avoid false positives with 'email address'
    'network': { category: 'IT', step: 'ip_address' },
    'vpn': { category: 'IT', step: 'vpn_request' },
    'wifi': { category: 'IT', step: 'issue_type' },
    'mail': { category: 'IT', step: 'access_type' },
    // 'outlook': { category: 'IT', step: 'issue_type' }, // REMOVED duplicate
    'payroll': { category: 'HR', step: 'payroll' },
    'money': { category: 'HR', step: 'payroll' },
    'not working': { category: 'IT', step: 'issue_type' },
    'broken': { category: 'IT', step: 'issue_type' },
    'help': { category: 'IT', step: 'issue_type' },
    'issue': { category: 'IT', step: 'issue_type' }
};

// Functions
function selectCategory(category) {
    currentState.category = category;
    currentState.step = 'init';
    currentState.history = [];

    // UI Update
    heroSection.style.display = 'none';
    categoryGrid.style.display = 'none';
    chatCategoryTitle.textContent = `${category} Support`;

    chatInterface.classList.remove('hidden');
    userInput.focus();

    // Initialize Chat
    renderChat();
}

function processOption(option) {
    // 1. Add User Selection to History
    addMessageToHistory(option.label, 'user');

    // 2. Determine Next Step
    if (option.action === 'reset') {
        resetView();
        return;
    }

    // 3. Update State
    if (option.next) {
        currentState.step = option.next;
        setTimeout(() => {
            renderChat();
        }, 500); // Simulate bot thinking
    }
}

function renderChat() {
    const categoryData = decisionTree[currentState.category] || decisionTree['IT']; // Fallback
    const stepData = categoryData[currentState.step];

    if (!stepData) return;

    // Add Bot Message
    addMessageToHistory(stepData.message, 'bot');

    // If there is a template suggestion
    if (stepData.template) {
        setTimeout(() => {
            addTemplateToHistory(stepData.template);
        }, 400);
    }

    // Render Options
    renderOptions(stepData.options);
}

function addMessageToHistory(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;

    messageDiv.innerHTML = `
        <div class="message-content">${text}</div>
        <div class="timestamp">Just now</div>
    `;

    chatHistory.appendChild(messageDiv);
    scrollToBottom();
}

function addTemplateToHistory(template) {
    const templateDiv = document.createElement('div');
    templateDiv.className = 'message bot-message';

    templateDiv.innerHTML = `
        <div class="message-content">
            Here is the recommended request form:
            <a href="${template.link}" class="template-card">
                <div class="template-icon">${template.icon}</div>
                <div>
                    <strong>${template.title}</strong>
                    <div style="font-size: 12px; color: var(--text-muted)">Click to open</div>
                </div>
            </a>
        </div>
        <div class="timestamp">Just now</div>
    `;

    chatHistory.appendChild(templateDiv);
    scrollToBottom();
}

function renderOptions(options) {
    chatOptions.innerHTML = '';

    if (!options) return;

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        if (opt.action === 'reset') btn.classList.add('suggested-action');

        btn.textContent = opt.label;
        btn.onclick = () => processOption(opt);
        chatOptions.appendChild(btn);
    });
}

function resetView() {
    // Reset State
    currentState = {
        category: null,
        step: 'init',
        history: []
    };

    // Reset UI
    chatInterface.classList.add('hidden');
    setTimeout(() => {
        heroSection.style.display = 'block';
        categoryGrid.style.display = 'grid';

        // Clear Chat History
        chatHistory.innerHTML = '';
        chatOptions.innerHTML = '';
        userInput.value = '';
    }, 300);
}

function scrollToBottom() {
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

// Input Handling
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        handleSend();
    }
}

function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. Add User Message
    addMessageToHistory(text, 'user');
    userInput.value = '';

    // 2. Process Input logic
    processInput(text);
}

function processInput(text) {
    const lowerText = text.toLowerCase();

    // Check if decisionTree has the category, fallback to 'IT' if null/not found
    const categoryData = decisionTree[currentState.category] || decisionTree['IT'];
    const currentStepConfig = categoryData[currentState.step];

    // Special Handling: If we are in the data collection flow and expecting text input
    if (currentStepConfig && currentStepConfig.isInputStep) {
        setTimeout(() => {
            currentState.step = currentStepConfig.next;
            renderChat();
        }, 500);
        return;
    }

    // Keyword Matching - Longest Match Wins
    let bestMatch = null;
    let maxLen = 0;

    for (const [key, mapping] of Object.entries(keywordMap)) {
        if (lowerText.includes(key)) {
            if (key.length > maxLen) {
                maxLen = key.length;
                bestMatch = mapping;
            }
        }
    }

    if (bestMatch) {
        // Found a match!
        setTimeout(() => {
            // If category switch needed
            if (bestMatch.category !== currentState.category) {
                currentState.category = bestMatch.category;
                chatCategoryTitle.textContent = `${bestMatch.category} Support`;
            }

            currentState.step = bestMatch.step;
            renderChat();
        }, 600);
        return;
    }

    // No match found
    setTimeout(() => {
        // Create a temporary 'fallback' state to show options
        const categoryData = decisionTree[currentState.category] || decisionTree['IT'];
        categoryData['fallback_options'] = {
            message: "I'm not sure which form matches that request. You can try rephrasing, or choose one of these options:",
            options: [
                { label: "Connect to Live Agent", next: 'live_agent_connect' },
                { label: "Create Default Request", next: 'general_incident' },
                { label: "Try Searching Again", action: 'reset' }
            ]
        };

        currentState.step = 'fallback_options';
        renderChat();
    }, 600);
}
