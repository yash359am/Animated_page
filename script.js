gsap.registerPlugin(ScrollTrigger);

// --- 1. CONFIGURATION ---
const frameCount = 193;
const currentFrame = (index) => `./images/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;

const canvas = document.querySelector("#scroll-canvas");
const context = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- 2. IMAGE PRELOADING ---
const images = [];
const airpods = { frame: 0 };

for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
}

// --- 3. GSAP SCROLL ANIMATION ---
function initScrollAnimation() {
    gsap.to(airpods, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
        },
        onUpdate: render,
    });

    // Name Reveal Initial
    gsap.to(".name-reveal", {
        opacity: 1,
        y: 0,
        duration: 1.5,
        ease: "power4.out",
        delay: 0.5
    });

    // Vertical Scroll for Name (Downward)
    gsap.to(".hero-content", {
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom 80%", // Longer engagement
            scrub: true,
        },
        y: "50vh",
        opacity: 0,
        scale: 0.8
    });

    // Section Animations
    gsap.from(".glass-card", {
        scrollTrigger: {
            trigger: ".about",
            start: "top 80%",
            end: "top 20%",
            scrub: true,
        },
        y: 100,
        opacity: 0,
        scale: 0.9
    });
}

function render() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const img = images[airpods.frame];
    
    // Maintain Aspect Ratio (Cover)
    const ratio = Math.max(canvas.width / img.width, canvas.height / img.height);
    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;
    
    context.drawImage(
        img, 
        0, 0, img.width, img.height,
        centerShift_x, centerShift_y, img.width * ratio, img.height * ratio
    );
}

// Handle Resize
window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render();
});

// Wait for first image to load then render
images[0].onload = render;

// --- 4. THREE.JS 3D ELEMENTS ---
function initThree() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    const container = document.getElementById('three-container');
    renderer.setSize(window.innerWidth, container.offsetHeight);
    container.appendChild(renderer.domElement);

    // Create a cool 3D Object (Torus Knot)
    const geometry = new THREE.TorusKnotGeometry(10, 3, 100, 16);
    const material = new THREE.MeshNormalMaterial({ wireframe: true });
    const torusKnot = new THREE.Mesh(geometry, material);
    scene.add(torusKnot);

    camera.position.z = 30;

    function animate() {
        requestAnimationFrame(animate);
        torusKnot.rotation.x += 0.01;
        torusKnot.rotation.y += 0.01;
        renderer.render(scene, camera);
    }
    animate();

    // GSAP Sync with scroll
    gsap.to(torusKnot.rotation, {
        scrollTrigger: {
            trigger: "#three-container",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        },
        x: Math.PI * 2,
        y: Math.PI * 2
    });
}

// --- 5. BARBA.JS TRANSITIONS ---
function initBarba() {
    barba.init({
        transitions: [{
            name: 'opacity-transition',
            leave(data) {
                return gsap.to(data.current.container, {
                    opacity: 0,
                    duration: 0.5
                });
            },
            enter(data) {
                return gsap.from(data.next.container, {
                    opacity: 0,
                    duration: 0.5
                });
            }
        }]
    });
}

// --- 6. INITIALIZATION ---
window.onload = () => {
    initScrollAnimation();
    initThree();
    initBarba();
};
