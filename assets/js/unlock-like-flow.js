    // --- LOGIC ---
    const params = new URLSearchParams(window.location.search);
    const box = document.getElementById('card');
    
    // GANTI DENGAN LINK WEB 1 KAMU
    const WEB_1_URL = "https://official.dickynews.com/"; 
    
    let attempt = 1;

    // 1. GENERATOR MODE (DICKY ADMIN)
    if (!params.get("v")) {
        box.innerHTML = `
            <h2>Dicky Generator</h2>
            <p class="desc">Buat link akses khusus video YouTube baru.</p>
            <input type="url" id="ytInp" placeholder="Link Video YouTube...">
            <input type="text" id="passInp" placeholder="Set Password VIP">
            <button class="btn btn-black" onclick="generate()">Generate Link</button>
            <div id="resultArea" style="display:none" onclick="copy()"></div>
        `;
        window.generate = () => {
            const yt = document.getElementById('ytInp').value.trim();
            const ps = document.getElementById('passInp').value;
            if(!yt || !ps) return alert("Harap isi link video YouTube dan password!");
            let ytUrl;
            try { ytUrl = new URL(yt); }
            catch (_) { return alert("Periksa kembali format link YouTube."); }
            if(!["https:", "http:"].includes(ytUrl.protocol)) return alert("Link YouTube harus menggunakan HTTP atau HTTPS.");
            const bytes = new TextEncoder().encode(JSON.stringify({yt: ytUrl.href, ps}));
            let binary = "";
            bytes.forEach(byte => binary += String.fromCharCode(byte));
            const encoded = btoa(binary).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
            document.getElementById('resultArea').innerText = window.location.origin + window.location.pathname + "?v=" + encoded;
            document.getElementById('resultArea').style.display = 'block';
        }
        window.copy = () => { navigator.clipboard.writeText(document.getElementById('resultArea').innerText); alert("Link Berhasil Disalin!"); }
    } 
    // 2. USER MODE (PILIH OPSI)
    else {
        let data;
        try {
            const raw = params.get("v").replace(/-/g, '+').replace(/_/g, '/');
            const binary = atob(raw + "=".repeat((4 - raw.length % 4) % 4));
            const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
            data = JSON.parse(new TextDecoder().decode(bytes));
        } catch (_) {
            box.innerHTML = "<h2>Link tidak valid</h2><p class='desc'>Format link ini rusak. Minta pembuat link membuat ulang link unlocker.</p>";
            data = {};
        }
        
        box.innerHTML = `
            <div class="icon-wrapper"><i class="fas fa-lock"></i></div>
            <h2>Unlock Access</h2>
            <p class="desc">KAMU BISA PILIH OPSI PASSWORD UNTUK LANGSUNG KE MEDIAFIRE atau KAMU JUGA BISA PILIH OPSI TANPA PASSWORD DENGAN SERANGKAIAN TUGAS FOLLOW & SUBSCRIBE</p>
            
            <div id="mainUI">
                <input type="text" id="inputPass" placeholder="masukkan password...">
                <button class="btn btn-black" onclick="checkPassword()">UNLOCK LINK DENGAN PASSWORD</button>
                
                <div class="divider">ATAU</div>
                
                <button id="btnTask" class="btn btn-red">UNLOCK LINK DENGAN BERIKAN LIKE & KOMENTAR PADA VIDEO BERIKUT (TANPA PASSWORD)</button>
            </div>
            <div id="statusMsg"></div>
        `;
        // Jalur merah: langsung ke Web Utama. Tugas hanya muncul setelah tombol DOWNLOAD diklik di Web Utama.
        document.getElementById('btnTask').addEventListener('click', function () {
            window.location.assign(WEB_1_URL);
        });

        // Logika Jalur Password (VIP)
        window.checkPassword = () => {
            const input = document.getElementById('inputPass').value;
            if(input === data.ps) {
                goDestination("bypass");
            } else {
                alert("Password Salah! SILAKAN SIMAK VIDEO.");
            }
        }

        // Logika Jalur Tugas (Normal)
        function goDestination(mode) {
            // Kedua jalur kembali ke Web Utama. Password memakai mode bypass;
            // jalur merah kembali ke jalur normal. Tujuan MediaFire dipilih oleh tombol DOWNLOAD di Web Utama.
            const webMain = new URL(WEB_1_URL);
            if (mode === "bypass") webMain.searchParams.set("method", "bypass");
            box.innerHTML = `<h2>Akses berhasil</h2><p class="desc">Membuka Web Utama...</p>`;
            window.location.assign(webMain.href);
        }
    }
