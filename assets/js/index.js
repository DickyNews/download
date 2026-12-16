
        document.addEventListener('DOMContentLoaded', async () => {
            const urlParams = new URLSearchParams(window.location.search);
            const method = urlParams.get("method");
            

            // --- 0. OFFICIAL-DOMAIN UNLOCKER ROUTES ---
            const routeModule = urlParams.get("module");
            const routePayload = urlParams.get("v");
            if (routeModule && routePayload) {
                if (routeModule !== "link" && routeModule !== "like") {
                    document.body.innerHTML = "<main><h1>Modul tidak dikenal</h1></main>";
                    return;
                }
                const targetPage = routeModule === "link" ? "/unlock-link.html" : "/unlock-like.html";
                const next = new URL("https://dickynews.github.io/download" + targetPage);
                next.searchParams.set("v", routePayload);
                const routeMethod = urlParams.get("method");
                if (routeMethod) next.searchParams.set("method", routeMethod);
                window.location.replace(next.href);
                return;
            }

            const referrer = document.referrer;
            const mainContent = document.getElementById("main-content");
            const blockScreen = document.getElementById("block-screen");
            
            // --- 2. LOGIKA PARAMETER BYPASS (JEMBATAN URL) ---
            const adminSessionKey = "dickynews_admin_direct_until";
            const adminRequested = urlParams.get("admin_direct") === "1" && urlParams.has("ticket");
            let adminDirect = false;
            let verifyingAdmin = adminRequested;
            let allowedEntry = false;
            // Install the guard before the asynchronous ticket exchange.
            document.querySelectorAll('.download-list .target-link').forEach((button) => {
                button.addEventListener('click', (event) => {
                    if (verifyingAdmin) { event.preventDefault(); return; }
                    if (!allowedEntry && !adminDirect) {
                        event.preventDefault();
                        blockScreen.style.display = "flex";
                    }
                });
            });
            if (adminRequested) {
                const ticket = urlParams.get("ticket");
                // Remove the one-time credential immediately and never retain it in storage.
                urlParams.delete("ticket");
                urlParams.delete("admin_direct");
                history.replaceState(null, "", window.location.pathname + (urlParams.toString() ? "?" + urlParams.toString() : "") + window.location.hash);
                try { sessionStorage.removeItem(adminSessionKey); } catch (_) {}
                try {
                    const response = await fetch("https://dickynews-publisher.alinkdicky45.workers.dev/admin-ticket/consume?ticket=" + encodeURIComponent(ticket), { cache: "no-store" });
                    const data = await response.json().catch(() => ({}));
                    if (response.ok && data.success === true) {
                        const seconds = Math.min(28800, Number(data.expires_in));
                        if (seconds > 0) {
                            adminDirect = true;
                            try { sessionStorage.setItem(adminSessionKey, String(Date.now() + seconds * 1000)); } catch (_) {}
                        }
                    }
                } catch (_) {}
            } else {
                try { adminDirect = Number(sessionStorage.getItem(adminSessionKey) || 0) > Date.now(); } catch (_) {}
            }

            let unlockUntil = 0;
            try { unlockUntil = Number(localStorage.getItem("dickynews_download_unlock_until") || 0); } catch (_) {}
            allowedEntry = (!!referrer && (referrer.includes("dickynews.github.io/youtubeadmin") || referrer.includes("official.dickynews.com") || referrer.startsWith("https://dickynews.github.io/"))) || unlockUntil > Date.now() || method === "bypass";
            if (method === "bypass") { try { localStorage.setItem("dickynews_download_unlock_until", String(Date.now() + 8 * 60 * 60 * 1000)); } catch (_) {} }

            // Publications may contain either JSON {url, ...} or a legacy
            // Base64 URL string. Decode only for the verified admin session.
            const decodeDestination = (raw) => {
                try {
                    const u = new URL(raw);
                    const encoded = u.searchParams.get("v");
                    if (!encoded || (u.searchParams.get("module") !== "link" && !u.pathname.includes("/linkdickynews/"))) return raw;
                    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
                    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
                    const binary = atob(padded);
                    const decoded = new TextDecoder().decode(Uint8Array.from(binary, ch => ch.charCodeAt(0)));
                    let destinationUrl = decoded;
                    try {
                        const payload = JSON.parse(decoded);
                        if (payload && typeof payload.url === "string") destinationUrl = payload.url;
                    } catch (_) {} // Legacy payload is the destination itself.
                    const destination = new URL(destinationUrl);
                    if (destination.protocol !== "https:" || destination.username || destination.password || destination.port) return raw;
                    const isMediaFire = ["mediafire.com", "www.mediafire.com"].includes(destination.hostname) && /^\/(file|download)\//i.test(destination.pathname);
                    const isEnhancerRepo = destination.hostname === "github.com" && destination.pathname.replace(/\/$/, "") === "/Dev4Mod/waenhancer";
                    if (isMediaFire || isEnhancerRepo) return destination.href;
                } catch (_) {}
                return raw;
            };

            const applyLink = (id, originalUrl) => {
                const el = document.getElementById(id);
                if (!el) return;
                const normalUrl = method ? `${originalUrl}&method=${method}` : originalUrl;
                el.href = adminDirect ? decodeDestination(normalUrl) : normalUrl;
                if (adminDirect) {
                    el.target = "_blank";
                    el.rel = "noopener noreferrer";
                    el.title = "Akses langsung admin";
                }
            };

            applyLink('link-gb', LINK_SETTINGS.gb_WA_pro);
            applyLink('link-mb', LINK_SETTINGS.mb_WA);
            applyLink('link-delta', LINK_SETTINGS.delta_WA);
            applyLink('link-litex', LINK_SETTINGS.lite_x_WA);
            applyLink('link-wa-enhancer-ori', LINK_SETTINGS.wa_enhancer_ori);
            applyLink('link-wa-enhancer-biz', LINK_SETTINGS.wa_enhancer_biz);
            
            document.getElementById('link-tutorial').href = LINK_SETTINGS.video_tutorial;
            document.getElementById('link-zarchiver').href = LINK_SETTINGS.zarchiver;
            document.getElementById('link-wa-root').href = LINK_SETTINGS.WA_root_detail;

            verifyingAdmin = false;

            // --- 3. INIT INFRASTRUKTUR ANIMASI (AOS) ---
            AOS.init({ duration: 700, once: false, mirror: true, offset: 30, disable: false });
        });

        // --- 4. EFFECTS PERSPECTIVE MOUSE (DESKTOP ONLY) ---
        if (!('ontouchstart' in window)) {
            window.addEventListener('mousemove', (e) => {
                const root = document.documentElement;
                root.style.setProperty('--m-x', (e.clientX / window.innerWidth) * 100 + '%');
                root.style.setProperty('--m-y', (e.clientY / window.innerHeight) * 100 + '%');
            });
        }
    