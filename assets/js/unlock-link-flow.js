    // --- DATA SOSIAL MEDIA ASLI ---
    const mySocials = [
        { n: "Follow Saluran WhatsApp", i: "fab fa-whatsapp", link: "https://whatsapp.com/channel/0029VbEWo9t0lwgmsyTMOM2S", verb: "follow" },
        { n: "Subscribe YouTube Utama", i: "fab fa-youtube yt", link: "https://youtube.com/@dickynews", verb: "subscribe" },
        { n: "Subscribe YouTube Kedua", i: "fab fa-youtube yt", link: "https://www.youtube.com/@GODickyNews", verb: "subscribe" },
        { n: "Follow Instagram", i: "fab fa-instagram ig", link: "https://www.instagram.com/dickynews", verb: "follow" },
        { n: "Follow TikTok", i: "fab fa-tiktok tk", link: "https://www.tiktok.com/@dickynewsofficial", verb: "follow" },
        { n: "Follow Facebook", i: "fab fa-facebook fb", link: "https://www.facebook.com/dickynews45", verb: "follow" }
    ];
    const SOCIAL_CONFIG_ENDPOINT = "https://dickynews-publisher.alinkdicky45.workers.dev/social-config";
    function applySocialConfig(config) {
      if (!config || typeof config !== "object") return;
      const pairs = [[0,"socialWhatsappChannel"],[1,"socialMainYt"],[2,"socialSecondYt"],[3,"socialInstagram"],[4,"socialTiktok"],[5,"socialFacebook"]];
      for (const [index,key] of pairs) { try { const u=new URL(config[key]); if(u.protocol==="https:") mySocials[index].link=u.href; } catch {} }
      if (config.taskYtName) mySocials[1].n=config.taskYtName;
      if (config.taskVideoName) mySocials[2].n=config.taskVideoName;
      if (config.taskWhatsappName) mySocials[0].n=config.taskWhatsappName;
    }

    const params = new URLSearchParams(window.location.search);
    const app = document.getElementById("app");

    function decodeDestination(value) {
        const normalized = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
        const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
        const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
        const decoded = new TextDecoder().decode(bytes);
        try { const payload = JSON.parse(decoded); if (payload && typeof payload.url === "string") return payload.url; } catch {}
        return decoded;
    }

    function renderUI() {
        const encryptedUrl = params.get("v");
        const method = params.get("method");

        if(!encryptedUrl) {
            // GENERATOR MODE
            app.innerHTML = `<h2>LINK GENERATOR</h2><p class="desc">Tempel URL tujuan untuk membuat link unlocker.</p><input id="link" style="width:100%; padding:18px; border-radius:15px; border:1.5px solid #d1d1d6; margin-bottom:15px; box-sizing:border-box;" placeholder="Paste URL Tujuan..."> <button class="btn-main" style="display:block; background:#1c1c1e" onclick="generate()">Generate Link</button><div id="res"></div>`;
        } 
        else if (method === "bypass") {
            // BYPASS MODE (PASSWORD BENAR DI WEB 3)
            app.innerHTML = `
                <i class="fas fa-check-circle" style="font-size:60px; color:var(--green); margin-bottom:20px;"></i>
                <h2>AKSES TERBUKA</h2>
                <p class="desc">Verifikasi dilewati. Silahkan ambil link download Anda di bawah ini.</p>
                <button class="btn-main" style="display:block;" onclick="window.location.href=decodeDestination('${encryptedUrl}')">AKSES LINK TUJUAN</button>
            `;
        }
        else {
            // TASK MODE (JALUR GRATIS / TANPA PIN)
            app.innerHTML = `<h2>VERIFIKASI</h2><p class="desc">Selesaikan langkah-langkah di bawah ini untuk membuka link WhatsApp Mod.</p><div id="tasks"></div><button id="finalLink" class="btn-main" onclick="window.location.href=decodeDestination('${encryptedUrl}')">AKSES LINK TUJUAN</button>`;
            const tasksContainer = document.getElementById("tasks");
            
            mySocials.forEach((s, idx) => {
                let b = document.createElement("button");
                b.className = "task-item";
                if(idx === 0) b.classList.add("is-active");
                b.dataset.attempt = "1";
                b.innerHTML = `<div class="task-content"><i class="${s.i}"></i><span>${s.n}</span></div>`;
                b.onclick = () => {
                    if(!b.classList.contains("is-active") || b.classList.contains("is-done") || b.disabled) return;
                    window.open(s.link, "_blank");
                    b.disabled = true;
                    b.classList.remove("is-error");
                    let count = 15;
                    let timer = setInterval(() => {
                        b.innerHTML = `<div class="task-content"><span>Sedang verifikasi ${s.n}... ${count}s</span></div>`;
                        if(count-- <= 0) {
                            clearInterval(timer);
                            b.disabled = false;
                            if(parseInt(b.dataset.attempt) === 1) {
                                b.classList.add("is-error");
                                b.innerHTML = `<div class="task-content"><i class="fas fa-exclamation-circle"></i><span>Sistem gagal memverifikasi :( Klik lagi dan pastikan kamu sudah ${s.verb}</span></div>`;
                                b.dataset.attempt = "2";
                            } else {
                                b.classList.remove("is-active", "is-error");
                                b.classList.add("is-done");
                                b.innerHTML = `<div class="task-content"><i class="fas fa-check"></i><span>BERHASIL</span></div>`;
                                let next = document.querySelectorAll(".task-item")[idx + 1];
                                if(next) next.classList.add("is-active");
                                else document.getElementById("finalLink").style.display = "block";
                            }
                        }
                    }, 1000);
                };
                tasksContainer.appendChild(b);
            });
        }
    }

    window.generate = () => { 
        let url = document.getElementById('link').value;
        if(url) {
            let final = window.location.origin + window.location.pathname + "?v=" + btoa(url);
            document.getElementById('res').innerHTML = `<div style="margin-top:20px; padding:15px; background:#fff; border-radius:15px; font-size:11px; word-break:break-all; text-align:left;"><strong>Link Anda:</strong><br>${final}</div>`;
        }
    };

    fetch(SOCIAL_CONFIG_ENDPOINT,{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{if(data&&data.success)applySocialConfig(data.config);renderUI();}).catch(()=>renderUI());
