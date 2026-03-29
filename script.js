const container = document.getElementById('scrollContainer');
const swipeIndicator = document.getElementById('swipeIndicator');

// We use the public Tenor API key used globally for public frontend apps
const TENOR_API_KEY = "LIVDSRZULELA";

// Helper function to dynamically pull exactly 100 UNIQUE, verified working GIFs
async function buildMassiveApology() {
    let allGifs = [];
    
    // Multiple varied queries to easily cover 100 unique apology gifs
    const queries = ["sorry cute", "please forgive me cute", "apology cat", "sad puppy sorry", "im sorry animal", "cute crying"];
    
    // Add a loading indicator temporarily while fetching 100 GIFs
    const loadingText = document.createElement('div');
    loadingText.style.color = "white";
    loadingText.style.position = "absolute";
    loadingText.style.top = "50%";
    loadingText.style.left = "50%";
    loadingText.style.transform = "translate(-50%, -50%)";
    loadingText.style.fontFamily = "sans-serif";
    loadingText.style.zIndex = "999";
    loadingText.innerText = "Gathering 100+ Cute Apologies... 💕";
    container.appendChild(loadingText);

    for (const query of queries) {
        if (allGifs.length >= 120) break; // Fetch slightly more to ensure uniqueness
        try {
            // Using public Tenor API to dynamically scrape exactly what we need
            const url = `https://g.tenor.com/v1/search?q=${encodeURIComponent(query)}&key=${TENOR_API_KEY}&limit=50`;
            const response = await fetch(url);
            const data = await response.json();
            
            data.results.forEach(item => {
                // Ensure the media actually has a valid GIF URL
                if (item.media && item.media[0] && item.media[0].gif && item.media[0].gif.url) {
                    allGifs.push(item.media[0].gif.url);
                }
            });
        } catch (error) {
            console.error("Failed fetching for query:", query, error);
        }
    }
    
    // Remove loading text
    loadingText.remove();

    // 1. SOLVE REPEATING: Remove all duplicates using a Set to guarantee 100% uniqueness
    let uniqueGifs = [...new Set(allGifs)].slice(0, 100);

    // Provide ultra-reliable fallback just in case the API limit is hit or offline
    if (uniqueGifs.length === 0) {
        uniqueGifs = [
            "https://media.giphy.com/media/XYEEvoX0Ub69ZgN9ai/giphy.gif",
            "https://media.giphy.com/media/fV8iuSEwLQ6005diSh/giphy.gif",
            "https://media.giphy.com/media/RM0FFEcOLBzEjtrbCK/giphy.gif",
            "https://media.giphy.com/media/ch67rqHED7Ue8mKupV/giphy.gif",
            "https://media.giphy.com/media/9JLOGsEfPjpR1179HE/giphy.gif"
        ];
    }

    // Inject exact unique GIFs into the scroll container
    uniqueGifs.forEach((gifUrl, index) => {
        const slide = document.createElement('div');
        slide.className = 'gif-slide';
        
        const img = document.createElement('img');
        img.src = gifUrl;
        img.alt = "";
        // Lazy loading is fundamental to stop 100 GIFs from crashing Safari/Chrome on mobile!
        img.loading = "lazy"; 
        
        // 2. SOLVE BROKEN GIFS: If any GIF is broken/deleted by the host, immediately remove it so Disha never sees a broken icon
        img.onerror = () => {
            slide.remove(); 
            console.warn("Deleted broken GIF:", gifUrl);
        };
        
        if (index === 0) {
            slide.classList.add('active'); 
        }
        
        slide.appendChild(img);
        container.appendChild(slide);
    });

    // High performance GPU-based Observer for glowing effects and hiding the swipe indicator
    const observerOptions = {
        root: container,
        threshold: 0.6 // Trigger when 60% of element is centered in viewport
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Apply the scale & glow effect
                entry.target.classList.add('active');
                
                // If they scroll past the very first slide, naturally fade out the swipe tutorial
                if (entry.target !== container.firstElementChild) {
                    swipeIndicator.classList.add('hidden');
                }
            } else {
                // Remove effect when off screen to massively reduce mobile GPU lag
                entry.target.classList.remove('active');
            }
        });
    }, observerOptions);

    // Give the DOM a tiny moment to render the newly injected slides before attaching observer
    setTimeout(() => {
        document.querySelectorAll('.gif-slide').forEach(slide => {
            observer.observe(slide);
        });
    }, 150);
}

// Start building the massive, non-repeating scroll feed
buildMassiveApology();
