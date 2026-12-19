# Ampon acceptance checks

Filter for **Davao City**. Save Milo, open the profile, and apply using a fictional email such as `visitor@example.org`. Use **Shelters** to review the application, schedule the next step and complete adoption. Check **Applications** and the public list.

Use the flows in [the feature matrix](features.csv). Repeat with keyboard navigation and a 390px viewport. Check empty and invalid values, duplicate submission, refresh, another browser session and permission denial. Load the static demo once before disconnecting. Shared writes require a network connection.

The server tests cover session rotation, stale writes, wrong origins and oversized payloads. Workflow tests exercise app-specific validation and access rules. Remaining checks include real device installation, field conditions and any external partner systems.
