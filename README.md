<p align="center">
  <img src="icon.svg" alt="DocuSeal Logo" width="21%">
</p>

# DocuSeal on StartOS

> Everything not listed in this document should behave the same as upstream
> DocuSeal. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[DocuSeal](https://github.com/docusealco/docuseal) is a document-signing platform: build PDF forms, collect signatures from several parties, and keep the finished documents on your own server. On StartOS the package supplies two things DocuSeal would otherwise expect you to configure — the address it builds signing links from, and its outbound email.

- **Upstream repo:** <https://github.com/docusealco/docuseal>
- **Wrapper repo:** <https://github.com/Start9Labs/docuseal-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The upstream image is used unmodified, with its own entrypoint, and one subcontainer runs the whole service.

| Property      | Value                                                             |
| ------------- | ----------------------------------------------------------------- |
| Image         | `docuseal/docuseal`                                               |
| Architectures | x86_64, aarch64                                                   |
| Entrypoint    | Upstream default                                                  |
| Subcontainer  | `docuseal-sub` — the `primary` daemon, and the one to `attach` to |

## Volume and Data Layout

| Volume     | Mount Point      | Purpose                                                   |
| ---------- | ---------------- | --------------------------------------------------------- |
| `docuseal` | `/data/docuseal` | DocuSeal's database and uploaded and signed documents     |
| `startos`  | not mounted      | `store.json`, read and written only by the package itself |

DocuSeal runs on its bundled SQLite database here; no separate database service is involved.

## File Models

One model, on the `startos` volume, and its fields exist because the value cannot be known until the package is installed.

| File         | Format | Modelled                | Written by                  |
| ------------ | ------ | ----------------------- | --------------------------- |
| `store.json` | JSON   | Yes — `FileHelper.json` | Every init, and the actions |

| Key             | Set by                               | Notes                                                                                              |
| --------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `APP_URL`       | The Set Primary URL action           | Kept as chosen, even while the address is not one the OS publishes                                 |
| `smtp`          | The Configure SMTP action            | StartOS's system SMTP, your own server, or disabled                                                |
| `connectedApps` | Connect an App and Disconnect an App | SHA-256 of the API keys given to each service, by package ID: one, unless a change was interrupted |

The package never rewrites `APP_URL`. What it gives DocuSeal is the stored address, followed to its hostname's current port and scheme; while that hostname is not one of the interface's published addresses, or nothing is stored, it prefers a published public domain (HTTPS first), otherwise the `.local` address, otherwise the first published address, and returns to the stored choice when its address comes back.

**No configuration file reaches the application.** `APP_URL` and `smtp` are passed as environment on each start:

| Variable                                                                                                                                     | When                    | Value                                    |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------- |
| `APP_URL`                                                                                                                                    | when an address exists  | The primary address, as described above  |
| `SMTP_ADDRESS`, `SMTP_PORT`, `SMTP_FROM`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_AUTHENTICATION`, `SMTP_ENABLE_STARTTLS`, `SMTP_ENABLE_SSL` | when SMTP is configured | Translated from the chosen SMTP settings |

Supplying SMTP by environment has a visible consequence inside the application: **DocuSeal hides its own Email/SMTP settings screen when those variables are present.** Selecting "Disabled" in the action is therefore how you take email configuration back into DocuSeal itself.

## Dependencies

None.

## Network Access and Interfaces

One interface, serving the whole application and its API. Dependent services reach the API at the interface's bridge address, with a key added by [Connect an App](#actions).

| Interface | Id   | Type | Port | Description                |
| --------- | ---- | ---- | ---- | -------------------------- |
| Web UI    | `ui` | ui   | 3000 | The DocuSeal web interface |

The port is bound on the `ui-multi` MultiHost and is not masked. The interface nominates the primary address as the one **Open UI** opens.

## Installation and First-Run Flow

Nothing is generated at install. Account creation is DocuSeal's own: the first visit to the web UI registers the administrator.

Install raises the one task, asking for the primary address (see [Tasks](#tasks)); until it is answered DocuSeal uses the preferred published address — a public domain (HTTPS first), otherwise `.local`, otherwise the first available. That matters more than it might sound: it is the address DocuSeal embeds in the signing-request links it emails to other people, so if those recipients are outside your network, choose a reachable one with [Set Primary URL](#actions) before sending anything.

Email is not configured until you run [Configure SMTP](#actions), and DocuSeal cannot send signing requests without it.

## Actions

Three user-facing actions, and one that other services raise as a task.

### Set Primary URL

Chooses which published address DocuSeal treats as its own — used for signing-request links, webhook callbacks, and absolute URLs in the API.

- **What it changes:** `APP_URL` in `store.json`, and through it the application's environment on the next start.
- **Cost:** seconds, then a restart.
- **Repeat safety:** idempotent. Links already sent keep pointing at the old address, so change it before distributing signing requests rather than after.
- **Input:** a dropdown of the interface's non-local addresses, with a public domain preferred (HTTPS first), otherwise `.local`, otherwise the first available, and the current choice prefilled.

### Configure SMTP

Sets up the outbound email DocuSeal needs to send signing requests.

- **What it changes:** `smtp` in `store.json`; the credentials are translated into DocuSeal's own environment variables on the next start.
- **Cost:** seconds, then a restart.
- **Repeat safety:** idempotent; the form is pre-filled with the current settings.
- **Options:** StartOS's system SMTP, your own server, or Disabled — which also restores DocuSeal's built-in Email settings screen, as described in [File Models](#file-models).

### Connect an App

`connect-app`, hidden: a service on this server raises it as a task, with its package ID, its name and the SHA-256 of an API key it generated (`connectAppTask` in `startos/actions/connectApp.ts`). Running it adds the key to the oldest active admin account, beside that account's own key, which stays the one DocuSeal's **API** settings show and rotate.

- **What it changes:** a row in DocuSeal's `access_tokens`, written by a Rails script in a temporary subcontainer, and the key's SHA-256 under `connectedApps` in `store.json`.
- **Cost:** a few seconds; no restart. DocuSeal must be running and have an admin account.
- **Repeat safety:** idempotent. A new key from the same service replaces its earlier one. Uninstalling the service leaves its key; use [Disconnect an App](#disconnect-an-app).
- **Trust:** the task carries the requesting service's package ID and the key's SHA-256, never the key, both fixed in the form.

### Disconnect an App

Deletes the key of a service connected with Connect an App. Shown while there is one.

- **What it changes:** that service's rows in `access_tokens`, and its entry in `connectedApps`. The admin's own key and other services' keys stay.
- **Cost:** a few seconds; no restart. Works whether or not DocuSeal is running, and after the service is uninstalled.

## Tasks

One task of its own, `important`, on [Set Primary URL](#actions). It is raised while no primary address is stored or the stored one's hostname is not among the interface's published addresses, and clears when you pick one or the stored address comes back. It does not stop the service: DocuSeal uses the preferred published address meanwhile.

## Health Checks

One check, on the primary daemon.

| Check                     | Method                 | Grace Period |
| ------------------------- | ---------------------- | ------------ |
| `primary` "Web Interface" | Port 3000 is listening | 90 seconds   |

The 90-second grace covers a first start, where the application creates and migrates its database before binding. A failure after that means the process is down or crash-looping — read the service logs rather than looking for a networking fault.

## Backups and Restore

Both volumes are copied wholesale — `sdk.Backups.ofVolumes('docuseal', 'startos')`. No dump step and nothing excluded.

- **Included:** the database, every uploaded and signed document, accounts and templates, and `store.json` with the primary URL and SMTP settings.
- **Restore:** complete, and no reconfiguration is needed. If the restored server does not publish the address the backup recorded, DocuSeal uses the preferred published address and the Set Primary URL task is raised — answer it before sending new signing requests from a restored install.

## Limitations and Differences

1. **DocuSeal's built-in Email/SMTP settings screen is hidden while SMTP is configured here.** Select Disabled in the action to manage email from inside DocuSeal instead.
2. **While the chosen primary address is not published, new signing links use the preferred published address** — a public domain (HTTPS first), otherwise `.local`, otherwise the first available. Recipients must be able to reach that address. The Set Primary URL task is raised for as long as that lasts.
3. **Signing requests need SMTP.** Nothing is sent until it is configured.
4. **No riscv64 build.** x86_64 and aarch64 only.

---

## Quick Reference for AI Consumers

```yaml
package_id: docuseal
image: docuseal/docuseal
architectures:
  - x86_64
  - aarch64
subcontainers:
  - docuseal-sub
volumes:
  docuseal: /data/docuseal
  startos: null # store.json; not mounted
file_models:
  - store.json
startos_managed_env_vars:
  - APP_URL
  - SMTP_ADDRESS # when SMTP is configured
  - SMTP_PORT # when SMTP is configured
  - SMTP_FROM # when SMTP is configured
  - SMTP_USERNAME # when SMTP is configured
  - SMTP_PASSWORD # when SMTP is configured
  - SMTP_AUTHENTICATION # when SMTP is configured
  - SMTP_ENABLE_STARTTLS # when SMTP is configured
  - SMTP_ENABLE_SSL # when SMTP is configured
dependencies: []
interfaces:
  ui: { type: ui, port: 3000 }
actions:
  - set-primary-url
  - manage-smtp
  - connect-app # hidden; raised as a task by services that use the API
  - disconnect-app # shown while a service is connected
tasks:
  - set-primary-url # important; raised while no published primary address is chosen
health_checks:
  - primary # the daemon's ready check, displayed "Web Interface"
```
