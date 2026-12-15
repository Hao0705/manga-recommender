
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.ranking-tab');
    const tableBody = document.querySelector('.ranking-table tbody');
    const genreFilter = document.querySelector('#genre-filter');
    const typeFilter = document.querySelector('#type-filter');

    if (!tableBody) return;

    const originalRows = Array.from(tableBody.querySelectorAll('tr'));

    let currentRanking = 'popular';

    function renderRows() {
        const genre = genreFilter?.value || '';
        const type = typeFilter?.value || '';

        const filteredRows = originalRows.filter((row) => {
            const matchesGenre =
                !genre || (row.dataset.genre || '').includes(genre);

            const matchesType =
                !type || row.dataset.type === type;

            return matchesGenre && matchesType;
        });

        filteredRows.sort((a, b) => {
            const aCells = a.querySelectorAll('td');
            const bCells = b.querySelectorAll('td');

            if (currentRanking === 'rated') {
                const scoreA = parseFloat(
                    aCells[3]?.textContent.trim().replace(',', '.')
                ) || 0;
                const scoreB = parseFloat(
                    bCells[3]?.textContent.trim().replace(',', '.')
                ) || 0;

                return scoreB - scoreA;
            }

            const membersA = Number(
                aCells[4]?.textContent.replace(/\D/g, '')
            ) || 0;
            const membersB = Number(
                bCells[4]?.textContent.replace(/\D/g, '')
            ) || 0;

            return membersB - membersA;
        });

        tableBody.replaceChildren(...filteredRows);

        filteredRows.forEach((row, index) => {
            const rankCell = row.querySelector('td');
            if (rankCell) rankCell.textContent = index + 4;
        });
    }

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            currentRanking = tab.dataset.ranking;

            tabs.forEach((item) => {
                const active = item === tab;
                item.classList.toggle('active', active);
                item.setAttribute('aria-selected', String(active));
            });

            renderRows();
        });
    });

    genreFilter?.addEventListener('change', renderRows);
    typeFilter?.addEventListener('change', renderRows);
});
