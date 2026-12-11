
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
            let adminDirect = false;
            if (urlParams.get("admin_direct") === "1" && urlParams.get("ticket")) {
                try {
                    const ticket = urlParams.get("ticket");
                    const response = await fetch("https://dickynews-publisher.alinkdicky45.workers.dev/admin-ticket/consume?ticket=" + encodeURIComponent(ticket), { cache: "no-store" });
                    const data = await response.json().catch(() => ({}));
                    if (response.ok && data.success === true) {
                        localStorage.setItem("dickynews_admin_direct_until", String(Date.now() + 8 * 60 * 60 * 1000));
                        adminDirect = true;
                    }
                } catch (_) {}
                urlParams.delete("ticket");
                urlParams.delete("admin_direct");
                history.replaceState(null, "", window.location.pathname + (urlParams.toString() ? "?" + urlParams.toString() : "") + window.location.hash);
            }
            adminDirect = adminDirect || (urlParams.get("admin_direct") === "1" &&
                Number(localStorage.getItem("dickynews_admin_direct_until") || 0) > Date.now());

            const unlockUntil = Number(localStorage.getItem("dickynews_download_unlock_until") || 0);
            const allowedEntry = (!!referrer && (referrer.includes("dickynews.github.io/youtubeadmin") || referrer.includes("official.dickynews.com") || referrer.startsWith("https://dickynews.github.io/"))) || unlockUntil > Date.now() || method === "bypass";
            if (method === "bypass") localStorage.setItem("dickynews_download_unlock_until", String(Date.now() + 8 * 60 * 60 * 1000));
            document.querySelectorAll('.download-list .target-link').forEach((button) => {
                button.addEventListener('click', (event) => {
                    if (!allowedEntry && !adminDirect) {
                        event.preventDefault();
                        blockScreen.style.display = "flex";
                    }
                });
            });

            const decodeDestination = (raw) => {
                try {
                    const u = new URL(raw);
                    const encoded = u.searchParams.get("v");
                    if (!encoded) return raw;
                    if (u.searchParams.get("module") === "link") {
                        const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
                        const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
                        const data = JSON.parse(atob(padded));
                        const destination = new URL(data.url);
                        const isMediaFire=destination.protocol==="https:"&&/(^|\.)mediafire\.com$/i.test(destination.hostname)&&/^\/(file|download)\//i.test(destination.pathname);
                        const isEnhancerRepo=destination.protocol==="https:"&&destination.hostname==="github.com"&&destination.pathname.replace(/\/$/,"")==="/Dev4Mod/waenhancer";
                        if (isMediaFire || isEnhancerRepo) return destination.href;
                        return raw;
                    }
                    if (u.pathname.includes("/linkdickynews/")) {
                        const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
                        const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
                        const binary = atob(padded);
                        const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
                        const destination = new TextDecoder().decode(bytes);
                        const target = new URL(destination);
                        if ((target.protocol === "https:" || target.protocol === "http:") && /(^|\.)mediafire\.com$/i.test(target.hostname)) return target.href;
                    }
                } catch (_) {}
                return raw;
            };

            const applyLink = (id, originalUrl) => {
                const el = document.getElementById(id);
                if (!el) return;
                const normalUrl = method ? `${originalUrl}&method=${method}` : originalUrl;
                el.href = adminDirect ? decodeDestination(normalUrl) : normalUrl;
                if (adminDirect) {
                    el.removeAttribute("target");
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
    