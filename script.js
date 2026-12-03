
// ========================================
// CYBERPUNK PROFILE SYSTEM
// ========================================

const CONFIG = {

    Background: {
        interval: 400,
        transition: 100,
        shuffle: true,
        brightness: 0.65,
        saturation: 0.85,
        parallaxStrength: 15
    },

    Music: {
        volume: 1.0,
        autoplay: true,
        loop: true
    },

    Effects: {
        rippleEnabled: true,
        parallaxEnabled: true
    }

};


// ========================================
// INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    initializeBackground();
    initializeMusic();
    initializeEffects();

    console.log("[SYSTEM] CYBERPUNK PROFILE ONLINE");

});


// ========================================
// CINEMATIC BACKGROUND SYSTEM
// ========================================

async function initializeBackground() {

    const config = CONFIG.Background;

    // Load generated photo list

    if (
        typeof PHOTO_LIST === "undefined" ||
        !Array.isArray(PHOTO_LIST)
    ) {

        console.warn("[BACKGROUND] photos.js not found.");
        return;

    }

    const photos = [...PHOTO_LIST];

    // Shuffle photos

    if (config.shuffle) {

        for (let i = photos.length - 1; i > 0; i--) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [photos[i], photos[j]] =
                [photos[j], photos[i]];

        }

    }

    // Preload photos

    const loaded = await Promise.all(

        photos.map(src => new Promise(resolve => {

            const img = new Image();

            img.onload = () => resolve(src);

            img.onerror = () => {

                console.warn(
                    "[BACKGROUND] Missing photo:",
                    src
                );

                resolve(null);

            };

            img.src = src;

        }))

    );

    const images = loaded.filter(Boolean);

    if (!images.length) {

        console.warn("[BACKGROUND] No photos found.");
        return;

    }

    // Create background layers

    const layers = [0, 1].map(() => {

        const layer = document.createElement("div");

        layer.className = "cinematic-background";

        layer.style.transitionDuration =
            `${config.transition}ms`;

        layer.style.filter =
            `brightness(${config.brightness}) ` +
            `saturate(${config.saturation})`;

        document.body.prepend(layer);

        return layer;

    });

    let index = 0;
    let active = 0;

    function setBackground(layer, src) {

        layer.style.backgroundImage =
            `url(${JSON.stringify(src)})`;

    }

    setBackground(layers[0], images[0]);

    layers[0].classList.add("active");

    console.log(
        `[BACKGROUND] ${images.length} photos loaded.`
    );

    // Accessibility

    if (
        images.length < 2 ||
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) return;

    // Fast cinematic montage

    setInterval(() => {

        if (document.hidden) return;

        index = (index + 1) % images.length;

        const next = 1 - active;

        setBackground(
            layers[next],
            images[index]
        );

        layers[next].classList.add("active");

        layers[active].classList.remove("active");

        active = next;

    }, config.interval);

}


// ========================================
// AUTOMATIC BACKGROUND MUSIC SYSTEM
// ========================================

function initializeMusic() {

    const config = CONFIG.Music;

    const music = document.getElementById("bgMusic");

    if (!music) {

        console.warn("[AUDIO] bgMusic not found.");
        return;

    }

    // Audio configuration

    music.volume = Math.max(
        0,
        Math.min(1, config.volume)
    );

    music.loop = config.loop;
    music.autoplay = config.autoplay;
    music.muted = false;

    // Create Cyberpunk audio status indicator

    const indicator = document.createElement("div");

    indicator.className = "audio-status";

    indicator.innerHTML = `
        <div class="visualizer" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
        </div>

        <div>
            CAN I CALL YOU TONIGHT?
            <br>
            <small id="musicStatus">
                AUDIO // INITIALIZING
            </small>
        </div>
    `;

    document.body.appendChild(indicator);

    const status = indicator.querySelector(
        "#musicStatus"
    );

    // Update audio status

    function updateStatus(message, online = false) {

        status.textContent = message;

        indicator.classList.toggle(
            "online",
            online
        );

    }

    // Music events

    music.addEventListener("playing", () => {

        updateStatus(
            "NOW PLAYING // DAYGLOW",
            true
        );

        console.log("[AUDIO] SYSTEM ONLINE");

    });

    music.addEventListener("pause", () => {

        updateStatus("AUDIO // OFFLINE");

    });

    music.addEventListener("waiting", () => {

        updateStatus("AUDIO // BUFFERING");

    });

    music.addEventListener("error", () => {

        updateStatus("AUDIO // FILE ERROR");

        console.error("[AUDIO] Unable to load music.mp3");

    });

    // Automatic playback

    async function playMusic() {

        try {

            await music.play();

            updateStatus(
                "NOW PLAYING // DAYGLOW",
                true
            );

        } catch (error) {

            if (error.name === "NotAllowedError") {

                updateStatus(
                    "AUDIO // AUTOPLAY BLOCKED"
                );

            } else {

                updateStatus(
                    "AUDIO // PLAYBACK ERROR"
                );

            }

            console.warn(
                "[AUDIO]",
                error.message
            );

        }

    }

    // Start immediately

    if (config.autoplay) {

        playMusic();

    } else {

        music.pause();

        updateStatus("AUDIO // DISABLED");

    }

}


// ========================================
// VISUAL EFFECTS SYSTEM
// ========================================

function initializeEffects() {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    // Background parallax

    if (CONFIG.Effects.parallaxEnabled) {

        document.addEventListener(
            "mousemove",
            event => {

                const strength =
                    CONFIG.Background.parallaxStrength;

                const x =
                    (
                        event.clientX /
                        window.innerWidth - 0.5
                    ) * strength;

                const y =
                    (
                        event.clientY /
                        window.innerHeight - 0.5
                    ) * strength;

                document.documentElement.style.setProperty(
                    "--mouse-x",
                    `${x}px`
                );

                document.documentElement.style.setProperty(
                    "--mouse-y",
                    `${y}px`
                );

            }
        );

    }

    // Cyberpunk click ripple

    if (CONFIG.Effects.rippleEnabled) {

        document.addEventListener(
            "pointerdown",
            event => {

                const ripple =
                    document.createElement("div");

                ripple.className = "ripple";

                ripple.style.left =
                    `${event.clientX}px`;

                ripple.style.top =
                    `${event.clientY}px`;

                document.body.appendChild(ripple);

                setTimeout(() => {

                    ripple.remove();

                }, 800);

            }
        );

    }

}
