# Run a shared evaluation

Start with a disposable local workspace and synthetic examples. The static demo at the public URL does not run the Node API.

1. Use Node 24 or newer. Set `SHARED=1` in the server process environment.
2. Supply `WORKSPACE_KEYS` as a JSON object. Each property name is a scope. Each value must be an independent, randomly generated secret of at least 32 characters. Keep keys out of source, client bundles, URLs and command arguments. The reserved scope `*` has network-wide access.
3. Run `npm start` from the repository root. Visit `http://127.0.0.1:4183` in a test browser. Choose **Staff sign in** and enter the matching key. Use separate browser profiles for staff and visitors.
4. Sessions end after eight hours for staff and thirty days for visitors. Signing in or out replaces the browser identity. Guest records remain in the database and cannot be recovered from an expired session.

`davao`, `cebu` and `qc` manage separate shelters. A network administrator can register another shelter and assign it a unique code. Add that code to your local key configuration. Applicant details are visible only to their original browser session and assigned staff.

### Optional listing photos

In the shared Node workspace, open **Shelters** and choose **Add photo**. Use a synthetic JPEG or PNG up to 5 MiB. Check the picture and its description for identifying details, including badges, phone numbers and addresses. Only use material you have permission to publish. A checkbox records that you confirmed permission. Keep any permission documents private.

The browser flattens the image onto white, resizes the longest edge to at most 480 pixels and sends RGB pixels with the description. The original stays on your device. The server creates a PNG containing only image headers, compressed pixels and an end marker. It stores that image and a confirmation time in the private SQLite workspace. There is no original-file endpoint. The image is visible on available listings, including to visitors. Paused and adopted listings stop serving the image.

Choose **Replace photo** to upload another, or **Remove photo** and confirm to delete the stored portrait and restore the illustration. A prior URL stops working on replacement or deletion. This does not revoke copies someone already downloaded or clear older database backups. Images are excluded from the offline cache. The illustration remains available in the static demo, for missing photos and when an image cannot load.

Run `node --test test/photos.test.js` to check staff permissions, limits, PNG contents, invalidation and deletion with synthetic pixels.

### Disposable local example

In a private terminal, run the following command to create a one-time local evaluation configuration and show its temporary administrator key. Do not use a recorded terminal or share the output.

```sh
node --input-type=module -e "import {randomUUID} from 'node:crypto'; import {createApp} from './server.js'; const k=randomUUID(); console.log(k); createApp({shared:true,keys:{'*':k}}).listen(4183,'127.0.0.1')"
```

This example stores state in memory until the process exits. For persistent evaluation use the environment variables above. The server writes `data/workspace.sqlite` in the current working directory. Back up that file while the process is stopped. Restore to a disposable installation and verify the contents before relying on a backup. Purge expired sessions and rotate scoped keys when access changes. Current sessions must also be revoked by clearing the sessions table while stopped.

### API and hosting

GET `/api/state` returns a projection for the current session. POST JSON to `/api/login` with a key to rotate the session. POST `/api/action` with the latest numeric revision, action type and values. A 409 response requires a fresh read before retry. POST `/api/logout` to discard access. Supply an exact same-origin Origin header on writes. Read `public/model.js` for allowed commands and fields. The static preview uses local storage instead.

The Node listener is loopback only. For a controlled HTTPS evaluation, configure `APP_ORIGIN` with the exact origin, preserve the Host header, isolate the server and data directory, and use a dedicated hostname. Keep the public demo and the shared server on separate origins. Session limits are per direct peer. One shared SQLite document is intended for small trials. Test capacity and concurrency before expansion.

### Before operational use

The gallery uses six original illustrative portraits and fictional Philippine shelters. No real adoption, shelter onboarding, visit booking, identity check or email delivery occurs. Shelter personnel make all placement decisions. Software use is free. Individual shelters set their own policies.

Replace shared keys with individually revocable accounts, add recovery and audit trails, agree on data retention and operator responsibilities, and exercise backup recovery. Verify permissions, consent, translations where applicable, accessible interaction and installed behavior on target devices.
