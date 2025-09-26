(function() {
    const form = document.getElementById('siteSearchForm');
    const input = document.getElementById('siteSearchInput');
    const grid = document.getElementById('propertyGrid');
    const noResults = document.getElementById('noResultsMsg');
    const sortSelect = document.getElementById('sortSelect');

    // Filter controls removed

    if (!form || !input || !grid) return;

    function normalize(text) {
        return (text || '').toString().trim().toLowerCase();
    }

    function matches(card, query) {
        if (!query) return true;
        const title = normalize(card.getAttribute('data-title'));
        const location = normalize(card.getAttribute('data-location'));
        const beds = normalize(card.getAttribute('data-beds'));
        const baths = normalize(card.getAttribute('data-baths'));
        const price = normalize(card.getAttribute('data-price'));
        const content = normalize(card.textContent);

        return (
            title.includes(query) ||
            location.includes(query) ||
            beds.includes(query) ||
            baths.includes(query) ||
            price.includes(query) ||
            content.includes(query)
        );
    }

    function matchesStructured(card, filters) {
        const loc = normalize(card.getAttribute('data-location'));
        if (filters.location && loc !== normalize(filters.location)) return false;
        return true;
    }

    // Keep original order for 'default' sorting
    const originalOrder = grid ? Array.from(grid.children) : [];

    function sortCards(mode) {
        if (!grid) return;
        const cards = Array.from(grid.getElementsByClassName('property-card'));
        let sorted = [...cards];
        if (mode === 'priceAsc') {
            sorted.sort((a, b) => Number(a.getAttribute('data-price')) - Number(b.getAttribute('data-price')));
        } else if (mode === 'priceDesc') {
            sorted.sort((a, b) => Number(b.getAttribute('data-price')) - Number(a.getAttribute('data-price')));
        } else if (mode === 'newest') {
            sorted.sort((a, b) => new Date(b.getAttribute('data-date')) - new Date(a.getAttribute('data-date')));
        } else {
            sorted = originalOrder.filter(el => cards.includes(el));
        }

        // Re-append in sorted order
        sorted.forEach(card => grid.appendChild(card));
    }

    function filter(query) {
        const q = normalize(query);
        const cards = Array.from(grid.getElementsByClassName('property-card'));
        const filters = {
            location: ''
        };
        let visibleCount = 0;
        cards.forEach(card => {
            const isMatch = matches(card, q) && matchesStructured(card, filters);
            card.style.display = isMatch ? '' : 'none';
            if (isMatch) visibleCount++;
        });
        if (noResults) {
            noResults.classList.toggle('hidden', visibleCount !== 0);
        }

        // After filtering, keep current sort applied so the visible items are ordered
        if (sortSelect) sortCards(sortSelect.value);
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        filter(input.value);
        const propsSection = document.getElementById('properties');
        if (propsSection) {
            propsSection.scrollIntoView({ behavior: 'smooth' });
        }
    });

    input.addEventListener('input', function() {
        filter(input.value);
    });

    // Removed filter panel event handlers

    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortCards(sortSelect.value);
        });
    }
})();

