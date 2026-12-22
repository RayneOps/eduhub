# EduHub public launch

Use the feature/eduhub-preview branch of RayneOps/codex-workspace. The project lives in eduhub-preview. To bring it into RayneOps/eduhub on a local release branch based on 95cbb4a, apply eduhub-handoff/eduhub-v2.patch then eduhub-handoff/eduhub-v3.patch with git am. Skip V2 when already at that tree. Keep main unchanged.

From the project directory, use Node 22 or 24 and Python 3.12.

    cd frontend
    npm ci
    npm run release
    python ../scripts/release_check.py --serve

Open http://127.0.0.1:8788 and check the kiosk, mobile navigation and external links. Check the target domain is still yours before publishing.

## Cloudflare Pages

Upload only the contents of frontend/dist (index.html at ZIP root) to a new Pages Direct Upload project. Test its pages.dev URL before adding eduhub.rayneops.dev under Custom domains. If the hostname already serves another application, confirm migration first. Leave the apex and www intact. Direct Upload projects cannot be converted to Git integration. For later updates use the same project with Wrangler Pages deploy or a new ZIP. Use Deployments rollback for an earlier successful production version.

Verify HTTPS, 404 status for a random missing URL, /play/campus-kiosk, /robots.txt and /sitemap.xml. Check response headers for unexpected noindex and verify canonical links. Add a link from the RayneOps homepage. Verify the domain in Google Search Console and Bing Webmaster Tools. Submit https://eduhub.rayneops.dev/sitemap.xml and inspect the homepage. Search and answer engine placement depends on the engines.

## Release scope

Public static entry points live in frontend/release. The build reuses the existing Arcade modules and design tokens. The private Next.js and FastAPI preview remains separate from this build. No account, email, server rewards, public user publishing, admin tools, sync or background server is exposed. Only local game saves and completion checklists are available. Kiosk stores the last finished result. Treat the simulation as illustrative. Bias Detective remains under editorial review. Review written material before expanding the catalogue.

## Source collection

    python scripts/index_sources.py > ../eduhub-queue.json

Keep the queue private. The script uses curl and Python, checks robots per host, skips redirects and ambiguous responses and collects titles and links only. No recurring process is enabled. Verify publisher terms before scheduling. Remove navigation, news, duplicates and expired calls. Confirm each deadline, eligibility, region and official application URL with the provider. Add reviewed guides to programs in frontend/release/pages.jsx and rebuild. Recheck the closed Chevening cycle before reopening. Never upload the queue, source repository, credentials or preview database to Pages.

## V4 update
For the new kiosk forecast and shared preview changes apply eduhub-v4.patch after v3. The public version remains the static dist ZIP. The full Next app generates a standalone kiosk during npm run dev, npm run build or the included launchers. Run node release/kiosk.mjs from frontend before invoking Next directly. Refresh the two January 2027 deadlines on the provider sites before the next content update.
