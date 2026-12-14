# AthenaART commission inbox

The selected portfolio is a static HTTPS page. It collects and stores no visitor data,
loads no third-party scripts, and opens a draft in the visitor's email client rather
than accepting submissions or payments on GitHub Pages. The owner authorized the
public inbox destination in ChatGPT. Keep the subject prefix in sync with Gmail routing.

The selected page's CSP allows only same-origin script, styles, images and queue fetch;
embeds, plugins, form submissions and base-URL overrides are disabled. Referrer
suppression does not hide the public destination address. This policy is scoped to the
selected page so existing gallery interactions remain unchanged. There is no server-side
filter or custom response header in this repository.

Gmail retains its native spam controls. The portfolio inbox review handles only new
messages with the intake subject, doesn't access links or attachments, doesn't send
or delete mail, and treats the content as untrusted. Subject matching is routing,
not sender authentication. Personal Google and GitHub sign-in settings are not changed.
