document.addEventListener("DOMContentLoaded", () => {
    const uiState = {
        sport: "basketball",
        gender: "male",
        division: "premier",
        season: "2026"
    };

    const boxModal = new bootstrap.Modal(document.getElementById("boxScoreModal"));

    function refreshView() {
        document.documentElement.setAttribute("data-sport", uiState.sport);
        document.getElementById("tickerSportTag").textContent = uiState.sport.toUpperCase();

        document.querySelectorAll(".sport-pill").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.sport === uiState.sport);
        });

        const divSelect = document.getElementById("divisionFilter");
        const divText = divSelect.options[divSelect.selectedIndex].text;
        const genderText = uiState.gender === "male" ? "Men's" : "Women's";
        const sportText = uiState.sport.charAt(0).toUpperCase() + uiState.sport.slice(1);

        document.getElementById("contextText").textContent =
            `${sportText} • ${genderText} • ${divText} • ${uiState.season}`;
        document.getElementById("standingsHeading").textContent = `${divText.toUpperCase()} STANDINGS`;

        // Toggle Scoreboard Chips
        document.querySelectorAll(".game-chip").forEach(chip => {
            const match = chip.dataset.sport === uiState.sport && chip.dataset.gender === uiState.gender;
            chip.classList.toggle("d-none", !match);
        });

        // Toggle KPI Blocks
        document.querySelectorAll(".kpi-block").forEach(block => {
            const match =
                block.dataset.sport === uiState.sport &&
                block.dataset.gender === uiState.gender &&
                block.dataset.division === uiState.division;
            block.classList.toggle("d-none", !match);
        });

        // Toggle Standings Tables (with fallback if division has no static block yet)
        let foundStandings = false;
        document.querySelectorAll(".standings-view").forEach(view => {
            if (view.id === "divisionFallback") return;
            const match =
                view.dataset.sport === uiState.sport &&
                view.dataset.gender === uiState.gender &&
                view.dataset.division === uiState.division;
            view.classList.toggle("d-none", !match);
            if (match) foundStandings = true;
        });

        const fallback = document.getElementById("divisionFallback");
        fallback.classList.toggle("d-none", foundStandings);
        document.getElementById("fallbackDivLabel").textContent = `${sportText} ${genderText} ${divText}`;

        // Toggle Leaders Blocks
        document.querySelectorAll(".leaders-block").forEach(block => {
            const match =
                block.dataset.sport === uiState.sport &&
                block.dataset.gender === uiState.gender &&
                block.dataset.division === uiState.division;
            block.classList.toggle("d-none", !match);
        });
    }

    // Sport Switcher
    document.querySelectorAll(".sport-pill").forEach(btn => {
        btn.addEventListener("click", () => {
            uiState.sport = btn.dataset.sport;
            refreshView();
        });
    });

    // Gender Filter
    document.querySelectorAll("input[name='genderFilter']").forEach(radio => {
        radio.addEventListener("change", (e) => {
            uiState.gender = e.target.value;
            refreshView();
        });
    });

    // Division & Season Filters
    document.getElementById("divisionFilter").addEventListener("change", (e) => {
        uiState.division = e.target.value;
        refreshView();
    });

    document.getElementById("seasonFilter").addEventListener("change", (e) => {
        uiState.season = e.target.value;
        refreshView();
    });

    // Club Search Filter on Visible Table Rows
    document.getElementById("clubSearch").addEventListener("input", (e) => {
        const q = e.target.value.toLowerCase().trim();
        document.querySelectorAll(".standings-view:not(.d-none) tbody tr").forEach(tr => {
            const name = tr.dataset.club || "";
            tr.style.display = name.includes(q) ? "" : "none";
        });
    });

    // Column Sorting on Static Table Headers
    document.querySelectorAll(".sortable-table th[data-col]").forEach(th => {
        th.addEventListener("click", () => {
            const colIdx = Number(th.dataset.col);
            const type = th.dataset.type || "text";
            const tbody = th.closest("table").querySelector("tbody");
            const asc = th.dataset.asc !== "true";
            th.dataset.asc = String(asc);

            const rows = Array.from(tbody.querySelectorAll("tr"));
            rows.sort((a, b) => {
                const rawA = a.children[colIdx]?.textContent.trim() || "";
                const rawB = b.children[colIdx]?.textContent.trim() || "";
                if (type === "num") {
                    const numA = parseFloat(rawA.replace(/[^0-9.-]/g, "")) || 0;
                    const numB = parseFloat(rawB.replace(/[^0-9.-]/g, "")) || 0;
                    return asc ? numA - numB : numB - numA;
                }
                return asc ? rawA.localeCompare(rawB) : rawB.localeCompare(rawA);
            });

            rows.forEach(r => tbody.appendChild(r));
        });
    });

    // Open Box Score Modal from Static Game Card Attributes
    document.querySelectorAll(".game-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            document.getElementById("mStatus").textContent = chip.dataset.status || "";
            document.getElementById("mVenue").textContent = chip.dataset.venue || "";
            document.getElementById("mHomeName").textContent = chip.dataset.homeName || "";
            document.getElementById("mHomeRec").textContent = `Record: ${chip.dataset.homeRec || ""}`;
            document.getElementById("mHomeScore").textContent = chip.dataset.homeScore || "0";
            document.getElementById("mAwayName").textContent = chip.dataset.awayName || "";
            document.getElementById("mAwayRec").textContent = `Record: ${chip.dataset.awayRec || ""}`;
            document.getElementById("mAwayScore").textContent = chip.dataset.awayScore || "0";
            boxModal.show();
        });
    });

    refreshView();
});