
// ========================================
// CINEMATIC PROFILE SYSTEM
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
        volume: 0.10,
        fadeDuration: 3000,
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

    console.log("PROFILE SYSTEM INITIALIZED");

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

        console.warn("photos.js not found.");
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

                console.warn("Missing photo:", src);
                resolve(null);

            };

            img.src = src;

        }))

    );

    const images = loaded.filter(Boolean);

    if (!images.length) {

        console.warn("No background photos found.");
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

    console.log(`${images.length} photos loaded.`);

    // Respect reduced motion preference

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
// BACKGROUND MUSIC SYSTEM
// ========================================

function initializeMusic() {

    const config = CONFIG.Music;

    const music = document.getElementById("bgMusic");

    if (!music) {

        console.warn("bgMusic element not found.");
        return;

    }

    music.volume = 0;
    music.loop = config.loop;

    let fadeTimer = null;

    // Create music player

    const control = document.createElement("button");

    control.className = "music-control";
    control.type = "button";

    control.setAttribute(
        "aria-label",
        "Toggle music"
    );

    control.innerHTML = `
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
                INITIALIZING...
            </small>
        </div>
    `;

    document.body.appendChild(control);

    const status = document.getElementById(
        "musicStatus"
    );

    // Smooth volume fade

    function fadeIn() {

        clearInterval(fadeTimer);

        const startVolume = music.volume;
        const startTime = performance.now();

        fadeTimer = setInterval(() => {

            const progress = Math.min(
                (performance.now() - startTime) /
                Math.max(config.fadeDuration, 1),
                1
            );

            music.volume = Math.max(
                0,
                Math.min(
                    1,
                    startVolume +
                    (config.volume - startVolume)
                    * progress
                )
            );

            if (progress >= 1) {

                clearInterval(fadeTimer);

            }

        }, 30);

    }

    // Play music

    async function playMusic() {

        try {

            await music.play();

            return true;

        } catch (error) {

            status.textContent =
                music.error
                    ? "AUDIO UNAVAILABLE"
                    : "CLICK TO PLAY";

            console.warn(
                "Playback:",
                error.message
            );

            return false;

        }

    }

    // Music events

    function onMusicPlaying() {

        control.classList.add("playing");

        status.textContent =
            "NOW PLAYING • DAYGLOW";

        document.removeEventListener(
            "click",
            unlockMusic
        );

        fadeIn();

    }

    music.addEventListener(
        "play",
        onMusicPlaying
    );

    music.addEventListener("pause", () => {

        clearInterval(fadeTimer);

        control.classList.remove("playing");

        status.textContent = "PAUSED";

    });

    music.addEventListener("error", () => {

        clearInterval(fadeTimer);

        control.classList.remove("playing");

        status.textContent = "AUDIO UNAVAILABLE";

        document.removeEventListener(
            "click",
            unlockMusic
        );

    });

    // Music toggle

    control.addEventListener("click", () => {

        if (music.paused) {

            music.volume = 0;
            playMusic();

        } else {

            music.pause();

        }

    });

    // Browser autoplay fallback

    function unlockMusic(event) {

        if (control.contains(event.target)) return;

        if (music.paused) {

            playMusic();

        }

    }

    // Immediate autoplay

    if (config.autoplay) {

        if (!music.paused) {

            onMusicPlaying();

        } else {

            playMusic().then(success => {

                if (!success && !music.error) {

                    document.addEventListener(
                        "click",
                        unlockMusic
                    );

                }

            });

        }

    } else {

        music.pause();
        status.textContent = "CLICK TO PLAY";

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

    // Mouse click ripple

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
