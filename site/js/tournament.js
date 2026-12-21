export default {
    data() {
        return {
            season: '',
            major: '',
            eventInfo: {},

            currentRoute: '/',
            currentView: 'loading',

            loaded: false,
            standings: {},
            playerCodes: [],
            countryStats: {},
            usage: [],
            allRounds: [],
            pairings: {},

            favs: [],

            monUsageSearch: '',
            playerStandingsSearch: '',
            usageFilter: 'all',
            usageShowMegas: false,
            usageLookup: {},

            filters: {
                items: [],
                teras: [],
                moves: [],
                abilities: [],
                teammates: [],
                natures: [],
            },

            phaseFilter: 'total',

            keyboardShortcuts: true,

            filteredPlayers: [],

            hideFinishedPairings: false,

            sorts: {
                usage: { column: 'total', dir: 1 },
            },

            opponentsCompact: false,

            teamsheetStyle: 'paste',

            shownOppTeamRow: '',

            spriteCoords: {},
            hdItemCoords: {},
            countryCodes: {},

            monImgBase: '',

            nav: [],

            latestHashes: {
                standings: '',
                roster: '',
            },
            liveUpdateFrequency: 240,
        }
    },
    computed: {
        currentProps() {
            let route = (this.currentRoute || '/');
            let chunks = [];
            let secondary = "";

            if (!this.loaded) {
                return {};
            }

            this.currentView = 'standings-main';

            if (route != '/') {
                // route -> view
                chunks = route.split('/');
                switch (chunks[0]) {
                    case 'player':
                        this.currentView = 'player';
                        break;
                    case 'pairings':
                        this.currentView = 'pairings';
                        break;
                    case 'countries':
                        this.currentView = 'country-stats';
                        break;
                    case 'country':
                        this.currentView = 'country';
                        break;
                    case 'usage':
                        this.currentView = 'usage';
                        break;
                    case 'mon':
                        this.currentView = 'mon';
                        break;
                }

                secondary = chunks[1] || "";
            }

            // view -> props
            switch (this.currentView) {
                case 'loading':
                    return {};

                case 'standings-main':
                    return {
                        standings: this.standings,
                        season: this.season,
                        eventInfo: this.eventInfo,
                        playerStandingsSearch: this.playerStandingsSearch,
                        filteredStandings: this.filteredStandings,
                        validFavs: this.validFavs,
                        keyboardShortcuts: this.keyboardShortcuts,
                    };

                case 'player':
                    let player = this.standings[secondary] || undefined;
                    if (!player) {
                        document.location = `/${this.season}/${this.major}`;
                        return {};
                    }

                    let opps = {};

                    if (player?.rounds) {
                        for (let i = 0; i < player.rounds.length; i++) {
                            let oppCode = player.rounds[i].opp;
                            opps[oppCode] = this.standings[oppCode] || {};

                            if (player.rounds[i].bye == 1) {
                                //console.log(player.rounds[i], i);
                                //opps[oppCode].name = "bye";
                            }
                        }

                        if (!player.groupedRounds) {
                            let phases = [
                                { phase: 3, rounds: player.rounds.filter(g => g.phase == 3) },
                                { phase: 2, rounds: player.rounds.filter(g => g.phase == 2) },
                                { phase: 1, rounds: player.rounds.filter(g => g.phase == 1) },
                            ];

                            player.groupedRounds = phases.filter(p => p.rounds.length > 0);
                        }
                    }

                    return {
                        season: this.season,
                        player: player,
                        playerCode: player.code,
                        opponents: opps,
                        monImgBase: this.monImgBase,
                        eventInfo: this.eventInfo,
                        teamsheetStyle: this.teamsheetStyle,
                        shownOppTeamRow: this.shownOppTeamRow,
                    };

                case 'pairings':
                    if (!secondary) {
                        if (this.allRounds.length) {
                            secondary = this.allRounds[this.allRounds.length - 1].num;
                        } else {
                            secondary = 1;
                        }
                    }

                    let pairings = this.pairings[secondary] || [];
                    let roundName = secondary;
                    let roundNum = secondary;
                    let matchesComplete = 0;

                    let favPairings = [];
                    let validFavs = this.validFavs;
                    for (const pairing of pairings) {
                        if (pairing.winner.length) {
                            matchesComplete++;
                        }
                        if (validFavs.length && (validFavs.includes(pairing.player) || validFavs.includes(pairing.opp))) {
                            favPairings.push(pairing);
                            // TODO: remove pairing from pairings array ?
                        }
                    }

                    let totalPairings = pairings.length;

                    if (pairings.length) {
                        roundName = pairings[0].rname;
                        roundNum = pairings[0].round;
                    }

                    if (roundName == roundNum) {
                        roundName = `Round ${roundNum}`;
                    }

                    if (this.hideFinishedPairings) {
                        pairings = pairings.filter(p => {
                            return !p.winner.length && p.other != 'Late';
                        });
                    }

                    return {
                        season: this.season,
                        eventInfo: this.eventInfo,
                        favPairings: favPairings,
                        pairings: pairings,
                        matchesComplete: matchesComplete,
                        totalPairings: totalPairings,
                        hideFinishedPairings: this.hideFinishedPairings,
                        standings: this.standings,
                        round: { name: roundName, num: roundNum },
                        allRounds: this.allRounds,
                    };

                case 'country-stats':
                    return {
                        season: this.season,
                        eventInfo: this.eventInfo,
                        countryStats: this.countryStats,
                        standings: this.standings,
                        countryCodes: this.countryCodes,
                    };

                case 'country':
                    let country = this.countryCodes[secondary.toUpperCase()] || "";
                    if (!country) {
                        document.location = `/${this.season}/${this.major}/countries`;
                        return {};
                    }

                    return {
                        season: this.season,
                        eventInfo: this.eventInfo,
                        countryStats: this.countryStats.find(c => c.country == secondary),
                        standings: this.standings,
                        countryCodes: this.countryCodes,
                        country: country,
                        countryCode: secondary,
                    };

                case 'usage':
                    return {
                        season: this.season,
                        eventInfo: this.eventInfo,
                        usage: this.usage,
                        filteredUsage: this.filteredUsage,
                        monUsageSearch: this.monUsageSearch,
                        usageFilter: this.usageFilter,
                        usageShowMegas: this.usageShowMegas,
                    };

                case 'mon':
                    let mon = this.usage.find((m) => m.code == secondary);

                    if (!mon) {
                        document.location = `/${this.season}/${this.major}/usage`;
                        return {};
                    }

                    return {
                        season: this.season,
                        eventInfo: this.eventInfo,
                        mon: mon,
                        monImgBase: this.monImgBase,
                        standings: this.standings,
                        filteredPlayers: this.filteredPlayers,
                        phaseFilter: this.phaseFilter,
                    };
            }

            return {};
        },

        filteredStandings() {
            if (!this.playerStandingsSearch.length) {
                return this.playerCodes;
            }

            return this.playerCodes.filter(
                (pcode) => {
                    // this is hideous
                    return this.standings[pcode].search
                        .includes(
                            this.playerStandingsSearch
                                .toLowerCase()
                                .normalize('NFD')
                                .replace(/[\u0300-\u036f]/g, '')
                        );
                }
            );
        },

        filteredUsage() {
            if (!this.monUsageSearch.length && this.usageFilter == 'all') {
                return this.usage;
            }

            return this.usage.filter(
                (usage) => {
                    let tSearch = true;
                    if (this.usageFilter != 'all') {
                        tSearch = usage.counts[this.usageFilter] > 0;
                    }

                    let nSearch = true;
                    if (this.monUsageSearch.length) {
                        nSearch = usage.code.includes(this.monUsageSearch.toLowerCase().replace(' ', ''));
                    }

                    return nSearch && tSearch;
                }
            );
        },

        validFavs() {
            // make sure favs played in this tour and sort by standings
            return this.favs
                .filter(f => this.standings[f] !== undefined)
                .sort((a, b) => this.standings[a].place > this.standings[b].place);
        },
    },
    methods: {
        init() {
            // the site had url hashes for like two weeks, so we account for those links
            if (window.location.hash.length > 1) {
                window.location = `${window.location.pathname}${window.location.hash.slice(1)}`;
                return;
            }

            // main listener that lets us have nice looking urls
            window.addEventListener('click', (e) => {
                if (e.target && e.target.closest('a')) {
                    const anchor = e.target.closest('a');
                    if ('pass' in anchor.dataset && anchor.dataset.pass == 1) {
                        return;
                    }

                    if (e.metaKey || e.ctrlKey) {
                        return;
                    }

                    e.preventDefault();

                    const url = anchor.getAttribute('href');
                    history.pushState({ page: url }, null, url);

                    const chips = window.location.pathname.split('/');
                    this.currentRoute = chips.slice(3).join('/');
                }
            });

            // listen on back button events
            window.addEventListener('popstate', (e) => {
                if (e.state) {
                    const chips = e.state.page.split('/');
                    this.currentRoute = chips.slice(3).join('/');
                }
            });

            document.addEventListener("keydown", (e) => {
                if (!this.keyboardShortcuts) {
                    return;
                }

                // ctrl+F, F3, cmd+F use the built in searches
                if (e.code === 'F3' || ((e.ctrlKey || e.metaKey) && e.code === 'KeyF')) {
                    if (this.currentView == 'standings-main') {
                        document.getElementById('playerStandingsSearch').focus();
                        e.preventDefault();
                    } else if (this.currentView == 'usage') {
                        document.getElementById('monUsageNameSearch').focus();
                        e.preventDefault();
                    }
                }

                // clear/reset search
                if (event.key === 'Escape') {
                    if (this.currentView == 'standings-main') {
                        this.playerStandingsSearch = '';
                    } else if (this.currentView == 'usage') {
                        this.monUsageSearch = '';
                    }
                }
            });

            // load up the favs from local storage
            let maybeFavs = localStorage.getItem('player-favorites');
            if (maybeFavs) {
                this.favs = JSON.parse(maybeFavs);
            }

            // same for teamsheet display style
            let maybeSheetStyle = localStorage.getItem('teamsheet-style');
            if (maybeSheetStyle) {
                this.teamsheetStyle = maybeSheetStyle;
            }

            // and keyboard shortcuts
            let maybeKeyboardShortcuts = localStorage.getItem('tour-keyboard-shortcuts');
            if (maybeKeyboardShortcuts !== null) {
                if (maybeKeyboardShortcuts.toLowerCase() == "true") {
                    maybeKeyboardShortcuts = true;
                } else {
                    maybeKeyboardShortcuts = false;
                }
                this.keyboardShortcuts = maybeKeyboardShortcuts;
            }

            // some init setup
            const chips = window.location.pathname.split('/');
            history.pushState({ page: window.location.pathname }, null, window.location.pathname);
            this.currentRoute = chips.slice(3).join('/');

            this.setMajor(chips[1], chips[2]);

            // safeguard
            if (this.liveUpdateFrequency < 30) {
                this.liveUpdateFrequency = 30;
            }
        },

        setNav(navData) {
            if (this.season == 'grassroots') {
                //navData.shift();
            }

            this.nav = navData;
        },

        setMajor(season, name) {
            this.season = season;
            this.major = name;

            this.getRegional(() => {
                this.getUsage();
            });
        },

        getRegional(cb) {
            fetch(`/api/v1/${this.season}/${this.major}`, {
                method: "GET",
                headers: { "Content-type": "application/json" },
            }).then((r) => {
                if (!r.ok) {
                    window.location = '/';
                }

                return r.json();
            }).then((d) => {
                this.standings = d.standings;
                this.eventInfo = d.event;

                this.getAllRounds();

                this.countryStats = {};
                this.playerCodes = [];

                // add sorted team
                this.resetTeamSort();

                for (const [ playerCode, player ] of Object.entries(this.standings)) {
                    // create playerCodes array
                    this.playerCodes.push(playerCode);

                    // add search string
                    this.standings[playerCode].search = player.name
                        .toLowerCase()
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '');

                    for (let i = 0; i < player.rounds.length; i++) {
                        let round = player.rounds[i].round;
                        if (!this.pairings[round]) {
                            this.pairings[round] = this.makePairings(round);
                        }
                    }

                    /*
                    // build "opponent info" section
                    this.standings[playerCode].oppInfo = {
                        "mons": {},
                    };
                    for (const round of player.rounds) {
                        const oppCode = round.opp;
                        if (!this.standings[oppCode]) {
                            continue;
                        }

                        const oppTeam = this.standings[oppCode].team;
                        for (const mon of oppTeam) {
                            const monCode = mon.code;
                            if (!(monCode in this.standings[playerCode].oppInfo.mons)) {
                                this.standings[playerCode].oppInfo.mons[monCode] = {
                                    "count": 0,
                                    "wins": 0,
                                };
                            }

                            this.standings[playerCode].oppInfo.mons[monCode].count++;
                            if (round.res == "W") {
                                this.standings[playerCode].oppInfo.mons[monCode].wins++;
                            }
                        }
                    }
                    */

                    // compile country stats
                    let country = player.country;
                    if (!country) {
                        continue;
                    }
                    if (!(country in this.countryStats)) {
                        this.countryStats[country] = {
                            country: country,
                            players: [],
                            phase2: 0,
                            cut: 0,
                            topPlayer: { place: 9999 },
                        };
                    }
                    if (player.place < this.countryStats[country].topPlayer.place) {
                        this.countryStats[country].topPlayer = {
                            place: player.place,
                            code: playerCode,
                        };
                    }

                    this.countryStats[country].players.push(playerCode);
                    this.countryStats[country].cut += player.cut;
                    this.countryStats[country].phase2 += player.p2;
                }

                this.countryStats = Object.values(this.countryStats);
                this.countryStats.sort((a, b) => a.players.length < b.players.length);

                if (this.eventInfo.status == 'in_progress') {
                    // in-progress events go into live update mode... in theory this
                    // should probably be done via websockets, but this site is all
                    // static files, so it's just going to be the dumb polling
                    setTimeout(() => {
                        this.checkForUpdates();
                    }, this.liveUpdateFrequency * 1000);
                }

                cb();
            });
        },

        getUsage() {
            fetch(`/api/v1/${this.season}/${this.major}/usage`, {
                method: "GET",
                headers: { "Content-type": "application/json" },
            }).then((r) => {
                if (!r.ok) {
                    window.location = `/${this.season}/${this.major}`;
                }
                return r.json();
            }).then((d) => {
                this.usage = d;

                this.usageLookup = {};

                this.usage.forEach((u, i) => {
                    u.counts['phase2Conversion'] = u.counts.phase2 / u.counts.total;
                    u.counts['cutConversion'] = u.counts.cut / u.counts.phase2;
                    u.counts['winRate'] = u.w / (u.w + u.l);

                    if (u.forms && u.forms.length) {
                        u.forms.forEach(f => {
                            f.counts['phase2Conversion'] = f.counts.phase2 / f.counts.total;
                            f.counts['cutConversion'] = f.counts.cut / f.counts.phase2;
                            f.counts['winRate'] = f.counts.w / (f.counts.w + f.counts.l);
                        });
                    }

                    this.usageLookup[u.code] = i;
                });

                this.loaded = true;
            });
        },

        getMonUsageByCode(code) {
            if (this.usageLookup[code] == undefined) {
                return false;
            }

            return this.usage[this.usageLookup[code]] || false;
        },

        checkForUpdates() {
            if (this.eventInfo.status != 'in_progress') {
                return;
            }

            fetch(`/api/v1/${this.season}/updates`, {
                method: "GET",
                headers: { "Content-type": "application/json" },
            }).then((r) => {
                return r.json();
            }).then((d) => {
                const latestHashes = d[this.eventInfo.code] || false;
                let standings = "";
                let roster = "";
                if (latestHashes) {
                    standings = latestHashes.standings;
                    roster = latestHashes.roster;
                }

                let standingsChange = (
                    this.latestHashes.standings.length &&
                    standings.length &&
                    standings != this.latestHashes.standings
                );

                let rosterChange = (
                    this.latestHashes.roster.length &&
                    roster.length &&
                    roster != this.latestHashes.roster
                );

                if (rosterChange || standingsChange) {
                    this.getRegional(() => {
                        // don't need to fetch usage during an event, probably
                        // but we can add it here later if needed...
                    });
                } else {
                    // the backend will only update every ~7 minutes (via pokedata)
                    setTimeout(() => {
                        this.checkForUpdates();
                    }, this.liveUpdateFrequency * 1000);
                }

                this.latestHashes.standings = standings;
                this.latestHashes.roster = roster;
            });
        },

        setLiveUpdateFrequency(frequency) {
            if (frequency >= 30) {
                this.liveUpdateFrequency = frequency;
            }
        },

        makePairings(round) {
            let pairings = [];
            let checked = {};

            for (const [playerCode, player ] of Object.entries(this.standings)) {
                if (checked[playerCode] || !playerCode) {
                    continue;
                }

                const match = player.rounds.find(m => m.round == round);
                if (!match) {
                    continue;
                }

                const opp = match?.opp || "";
                if (opp) {
                    checked[opp] = true;
                }
                checked[playerCode] = true;

                const oppMatch = this.standings[opp]?.rounds.find(m => m.round == round) || false;

                let winner = "";
                if (match.res == 'W') {
                    winner = playerCode;
                } else if (match.res == 'L' && oppMatch?.res == 'W') {
                    winner = opp;
                } else if(match.res == 'L' && oppMatch?.res == 'L') {
                    winner = 'none';
                } else if (match.res == 'T') {
                    winner = 'tie';
                }

                if (!winner && !opp && !match.late && !match.bye) {
                    continue;
                }

                pairings.push({
                    'round': match.round,
                    'rname': match.rname,
                    'player': playerCode,
                    'opp': (!match.bye && !match.late && opp) ? opp : false,
                    'winner': winner,
                    'table': match.tbl,
                    'other': match.late ? 'Late' : (match.bye ? 'Bye' : ''),
                });
            }

            pairings.sort((a, b) => parseInt(a.table) > parseInt(b.table));

            return pairings;
        },

        getAllRounds() {
            this.allRounds = [];

            // the first place player should have played in all possible rounds
            for (const [playerCode, player ] of Object.entries(this.standings)) {
                for (let i = 0; i < player.rounds.length; i++) {
                    this.allRounds.push({
                        name: player.rounds[i].rname,
                        num: player.rounds[i].round,
                    });
                }
                break;
            }

            this.allRounds.reverse();
        },

        sortUsage(column) {
            let sortInfo = this.sorts.usage;
            if (column == sortInfo.column) {
                sortInfo.dir *= -1;
            } else {
                sortInfo.column = column;
                sortInfo.dir = 1;
            }

            this.usage.sort((a, b) => {
                if (column in a.counts) {
                    a = a.counts;
                    b = b.counts;
                }
                if (a[column] < b[column]) {
                    return sortInfo.dir;
                } else if (a[column] > b[column]) {
                    return -sortInfo.dir;
                }
                return 0;
            });
        },

        // not really "sorting" but always put the specified mons first
        // this is meant to take the filtered list of mon codes, so this
        // method is a little annoying
        sortTeams(monsFirst) {
            for (const [playerCode, player ] of Object.entries(this.standings)) {
                this.standings[playerCode].teamSorted.sort((a, b) => {
                    if (monsFirst.includes(a.code) && monsFirst.includes(b.code)) {
                        if (monsFirst.indexOf(a.code) < monsFirst.indexOf(b.code)) {
                            return -1;
                        }
                        return 1;
                    }
                    if (monsFirst.includes(a.code)) {
                        return -1;
                    }
                    if (monsFirst.includes(b.code)) {
                        return 1;
                    }

                    let aUsage = this.getMonUsageByCode(a.code);
                    let bUsage = this.getMonUsageByCode(b.code);

                    if (!aUsage || !bUsage) {
                        // this shouldn't happen
                        return 0;
                    }

                    // usage sort
                    if (aUsage.counts.total > bUsage.counts.total) {
                        return -1;
                    } else if (bUsage.counts.total > aUsage.counts.total) {
                        return 1;
                    }

                    /*
                    // alpha sort
                    if (a.code < b.code) {
                        return -1;
                    } else if (b.code < a.code) {
                        return 1;
                    }
                    */

                    return 0;
                });
            }
        },

        // remove all team sorts
        resetTeamSort() {
            for (const [playerCode, player ] of Object.entries(this.standings)) {
                this.standings[playerCode].teamSorted = [];
                for (let i = 0; i < this.standings[playerCode].team.length; i++) {
                    this.standings[playerCode].teamSorted.push(
                        this.standings[playerCode].team[i]
                    );
                }
            }
        },

        updateUsageFilter(newVal) {
            if (![ 'all', 'points', 'phase2', 'cut' ].includes(newVal)) {
                return;
            }

            this.usageFilter = newVal;
        },

        setFilteredPlayers(players) {
            this.filteredPlayers = players.slice();
        },

        // filter for individual mon pages
        toggleFilter(filterType, filterCode, filterName, cb, monData) {
            let filter = this.filters[filterType].find(f => f.code == filterCode);

            if (!filter) {
                // add filter
                filter = { code: filterCode, name: filterName, filter: "includes" }
                this.filters[filterType].push(filter);
            } else {
                // flip to exclude
                if (filter.filter == "includes") {
                    filter.filter = "excludes";

                // remove filter
                } else {
                    this.filters[filterType] = this.filters[filterType].filter(f => f.code != filterCode);
                    filter = null;
                }

                if (filterType == 'teammates') {
                    this.resetTeamSort();
                }
            }

            if (cb) {
                if (!filter) {
                    cb.indeterminate = false;
                    cb.checked = false;
                } else if (filter.filter == "includes") {
                    cb.indeterminate = false;
                    cb.checked = true;
                } else if (filter.filter == "excludes") {
                    cb.indeterminate = true;
                    cb.checked = false;
                }
            }

            this.applyFilters(monData);
        },

        getFilterStr(monCode) {
            let filters = {
                includes: [],
                excludes: [],
            };

            this.filters.teammates.forEach(t => {
                if (t.code != monCode) {
                    filters[t.filter].push(`${t.name} (Teammate)`);
                }
            });

            this.filters.items.forEach(i => {
                filters[i.filter].push(`${i.name} (Item)`);
            });

            this.filters.teras.forEach(t => {
                filters[t.filter].push(`${t.name} Tera`);
            });

            this.filters.natures.forEach(n => {
                filters[n.filter].push(`${n.name} Nature`);
            });

            this.filters.moves.forEach(m => {
                filters[m.filter].push(`${m.name} (Move)`);
            });

            this.filters.abilities.forEach(a => {
                filters[a.filter].push(`${a.name} (Ability)`);
            });

            let filterStr = '';
            if (filters.includes.length) {
                filterStr = `Has: ${filters.includes.join(', ')}`;
            }
            if (filters.excludes.length) {
                filterStr = filterStr +
                    (filterStr.length ? '; ' : '') +
                    `Doesn't have: ${filters.excludes.join(', ')}`
                ;
            }

            return filterStr;
        },

        applyFilters(monData) {
            this.filteredPlayers = [];

            //console.log(this.filters);

            for (let i = 0; i < monData.players.length; i++) {
                let pcode = monData.players[i];
                let [ pmon ] = this.standings[pcode].team.filter(m => m.code == monData.code);

                if (!pmon) {
                    continue;
                }

                /*
                console.log(
                    'code',
                    this.filterCombined('teammates', this.standings[pcode].team, 'code'),
                    'altcode',
                    this.filterCombined('teammates', this.standings[pcode].team, 'altcode'),
                );
                */

                if (this.filterExact('items', pmon.itemcode) &&
                    this.filterExact('teras', pmon.tera) &&
                    this.filterExact('natures', pmon.nature) &&
                    this.filterExact('abilities', pmon.ability) &&
                    this.filterCombined('moves', pmon.moves, 'name') &&
                    this.filterCombined('teammates', this.standings[pcode].team, 'code') &&
                    this.playerMeetsPhaseRequirements(pcode)
                ) {
                    this.filteredPlayers.push(pcode);
                }
            }

            this.sortTeams(this.filters.teammates.map(t => t.code));
        },

        filterExact(filterType, filterCode) {
            return (
                !this.filters[filterType].length ||
                this.filters[filterType].some(f => f.code == filterCode && f.filter == "includes") ||
                this.filters[filterType].every(f => f.code != filterCode && f.filter == "excludes")
            );
        },

        filterCombined(filterType, dataset, dataKey) {
            return (
                !this.filters[filterType].length ||
                this.filters[filterType].every(f => {
                    const contains = dataset.some(d => d[dataKey] == f.code);

                    if (f.filter == "includes") {
                        return contains;
                    }
                    if (f.filter == "excludes") {
                        return !contains;
                    }

                    return true;
                })
            );
        },

        playerMeetsPhaseRequirements(pcode) {
            switch (this.phaseFilter) {
                case 'points':
                    return this.standings[pcode].points > 0;
                case 'phase2':
                    return this.standings[pcode].p2;
                case 'cut':
                    return this.standings[pcode].cut;
            }

            return true;
        },

        resetFilters() {
            this.filters.items = [];
            this.filters.teras = [];
            this.filters.natures = [];
            this.filters.moves = [];
            this.filters.abilities = [];
            this.filters.teammates = [];
            this.phaseFilter = 'total';

            document.querySelectorAll('.config-container input[type=checkbox]').forEach(e => {
                e.indeterminate = false;
                e.checked = false;
            });

            this.resetTeamSort();
        },

        isFiltered(monCodeException) {
            let teamFilter = this.filters.teammates.length;
            if (
                monCodeException &&
                this.filters.teammates.length == 1 &&
                this.filters.teammates.some(f => f.code == monCodeException)
            ) {
                teamFilter = 0;
            }

            return (
                this.phaseFilter != 'total' ||
                this.filters.items.length ||
                this.filters.teras.length ||
                this.filters.natures.length ||
                this.filters.moves.length ||
                this.filters.abilities.length ||
                teamFilter
            );
        },

        updatePhaseFilter(newVal) {
            this.phaseFilter = newVal;
        },

        getSortedClass(column) {
            const sortInfo = this.sorts.usage;
            if (sortInfo.column == column) {
                if (sortInfo.dir == -1) {
                    return "up";
                }
                if (sortInfo.dir == 1) {
                    return "down";
                }
            }
            return "";
        },

        setMonImgBase(base) {
            this.monImgBase = base;
        },

        copyToClipboard(value) {
            navigator.clipboard.writeText(value);
        },

        setSpriteCoords(data) {
            this.spriteCoords = data;
        },

        // for mons / items
        getSpritePos(name) {
            let pos = this.spriteCoords[name] || [ 0, 0 ];
            return `-${pos[0]}px -${pos[1]}px`;
        },

        setHDItemCoords(data) {
            this.hdItemCoords = data;
        },

        // for paste
        getHDItemSpritePos(name) {
            let pos = this.hdItemCoords[name] || [ 4000, 4000 ];
            return `-${pos[0] * 40}px -${pos[1] * 40}px`;
        },

        getPct(dec, precision) {
            if (isNaN(dec)) {
                return "-";
            }
            if (precision == undefined) {
                precision = 5;
            }
            return (dec * 100).toPrecision(dec >= 1 ? precision : dec < .1 ? precision - 2 : precision - 1).toLocaleString() + "%";
        },

        setCountryCodes(data) {
            this.countryCodes = data;
        },

        toggleOpponentsCompact() {
            this.opponentsCompact = !this.opponentsCompact;
        },

        toggleKeyboardShortcuts() {
            this.keyboardShortcuts = !this.keyboardShortcuts;
            localStorage.setItem('tour-keyboard-shortcuts', this.keyboardShortcuts);
        },

        toggleFav(playerCode) {
            let findPlayer = this.favs.findIndex(p => p == playerCode);
            if (findPlayer >= 0) {
                this.favs.splice(findPlayer, 1);
            } else {
                this.favs.push(playerCode);
            }

            localStorage.setItem('player-favorites', JSON.stringify(this.favs));
        },

        isFav(playerCode) {
            return this.favs.findIndex(p => p == playerCode) >= 0;
        },

        getNatureUp(nature) {
            return this.getNatureStats(nature)?.up || false;
        },

        getNatureDown(nature) {
            return this.getNatureStats(nature)?.down || false;
        },

        getNatureStats(nature) {
            switch (nature) {
                case 'Hardy':
                case 'Docile':
                case 'Bashful':
                case 'Quirky':
                case 'Serious':
                    return {};

                case 'Lonely':
                    return { "up": "Atk", "down": "Def" };
                case 'Adamant':
                    return { "up": "Atk", "down": "SpA" };
                case 'Naughty':
                    return { "up": "Atk", "down": "SpD" };
                case 'Brave':
                    return { "up": "Atk", "down": "Spe" };

                case 'Bold':
                    return { "up": "Def", "down": "Atk" };
                case 'Impish':
                    return { "up": "Def", "down": "SpA" };
                case 'Lax':
                    return { "up": "Def", "down": "SpD" };
                case 'Relaxed':
                    return { "up": "Def", "down": "Spe" };

                case 'Modest':
                    return { "up": "SpA", "down": "Atk" };
                case 'Mild':
                    return { "up": "SpA", "down": "Def" };
                case 'Rash':
                    return { "up": "SpA", "down": "SpD" };
                case 'Quiet':
                    return { "up": "SpA", "down": "Spe" };

                case 'Calm':
                    return { "up": "SpD", "down": "Atk" };
                case 'Gentle':
                    return { "up": "SpD", "down": "Def" };
                case 'Careful':
                    return { "up": "SpD", "down": "SpA" };
                case 'Sassy':
                    return { "up": "SpD", "down": "Spe" };

                case 'Timid':
                    return { "up": "Spe", "down": "Atk" };
                case 'Hasty':
                    return { "up": "Spe", "down": "Def" };
                case 'Jolly':
                    return { "up": "Spe", "down": "SpA" };
                case 'Naive':
                    return { "up": "Spe", "down": "SpD" };
            }

            return {};
        },

        getPlayerPaste(player) {
            let teamPaste = '';
            if (!player.team) {
                return "";
            }

            for (const mon of player.team) {
                teamPaste += `${mon.name}`;
                if (mon.item) {
                    teamPaste += ` @ ${mon.item}`;
                }
                teamPaste += `  \n`;
                teamPaste += `Ability: ${mon.ability}  \n`;
                teamPaste += `Level: 50  \n`;
                if (mon.tera) {
                    teamPaste += `Tera Type: ${mon.tera}  \n`;
                }
                if (mon.nature) {
                    teamPaste += `${mon.nature} Nature  \n`;
                }
                for (const move of mon.moves) {
                    if (!move || !('name' in move)) {
                        continue;
                    }
                    teamPaste += `- ${move.name}  \n`;
                }
                teamPaste += `\n`;
            }

            return teamPaste;
        },

        getSeasonName(season) {
            if (season == "grassroots") {
                return "Grassroots Events";
            }

            return `${season} Season`;
        },
    },
    components: {
        'loading': {
            template: '#loading-template',
        },
        'standings-main': {
            template: '#standings-main-template',
            props: [
                'season',
                'standings',
                'eventInfo',
                'playerStandingsSearch',
                'filteredStandings',
                'validFavs',
                'keyboardShortcuts',
            ],
            created: function() {
                document.title = `${this.eventInfo.name} Standings -- Reportworm Standings`;

                this.setNav([{
                    text: this.$parent.getSeasonName(this.season),
                    link: `/${this.season}`,
                    active: false,
                    pass: 1,
                }, {
                    text: `${this.eventInfo.name}`,
                    link: `/${this.season}/${this.eventInfo.code}`,
                    active: true,
                }]);
            },
            components: {
                'standings-row': {
                    template: '#standings-row-template',
                    props: [ 'player', 'pcode', 'eventInfo', 'season', 'showDrop', 'alwaysShowRes', 'teamKey' ],
                    methods: {
                        toggleFav(playerCode) {
                            this.$parent.toggleFav(playerCode);
                        },
                        isFav(playerCode) {
                            return this.$parent.isFav(playerCode);
                        },
                        getSpritePos(name) {
                            return this.$parent.getSpritePos(name);
                        },
                        getPct(dec, precision) {
                            return this.$parent.getPct(dec, precision)
                        },
                    },
                },
            },
            methods: {
                getSpritePos(name) {
                    return this.$parent.getSpritePos(name);
                },
                getPct(dec, precision) {
                    return this.$parent.getPct(dec, precision)
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
                searchPlayerStandings(e) {
                    this.$parent.playerStandingsSearch = e.target.value;
                },
                clearStandingsSearch() {
                    this.$parent.playerStandingsSearch = '';
                },
                toggleFav(playerCode) {
                    this.$parent.toggleFav(playerCode);
                },
                toggleKeyboardShortcuts() {
                    this.$parent.toggleKeyboardShortcuts();
                },
                isFav(playerCode) {
                    return this.$parent.isFav(playerCode);
                },
            },
        },
        'player': {
            template: '#player-template',
            props: [
                'season',
                'opponents',
                'player',
                'playerCode',
                'monImgBase',
                'eventInfo',
                'opponentsCompact',
                'teamsheetStyle',
                'shownOppTeamRow',
            ],
            created: function() {
                this.createdOrUpdated();
            },
            updated: function() {
                this.createdOrUpdated();
            },
            watch: {
                playerCode(newCode, oldCode) {
                    this.hideOppTeam();
                },
            },
            components: {
                'paste-mon': {
                    template: '#paste-mon-template',
                    props: [
                        'team',
                        'monImgBase',
                        'eventInfo',
                        'teamsheetStyle',
                    ],
                    methods: {
                        getHDItemSpritePos(itemCode) {
                            return this.$parent.getHDItemSpritePos(itemCode);
                        },
                        getNatureDown(nature) {
                            return this.$parent.getNatureDown(nature);
                        },
                        getNatureUp(nature) {
                            return this.$parent.getNatureUp(nature);
                        },
                        getDexForStyle(mon) {
                            if (this.teamsheetStyle == 'paste') {
                                return mon.alt ? mon.alt.dex : mon.dex;
                            }

                            return mon.showAlt ? mon.alt.dex : mon.dex;
                        },
                        getTypesForForm(mon) {
                            if (mon.showAlt && mon.alt) {
                                return mon.alt.types;
                            }
                            return mon.types;
                        },
                        toggleAlt(mon) {
                            if (mon.showAlt == undefined) {
                                mon.showAlt = false;
                            }
                            mon.showAlt = !mon.showAlt;
                        },
                    },
                },
            },
            methods: {
                createdOrUpdated() {
                    document.title = `${this.player.name} -- ${this.eventInfo.name} -- Reportworm Standings`;

                    this.setNav([{
                        text: this.$parent.getSeasonName(this.season),
                        link: `/${this.season}`,
                        active: false,
                        pass: 1,
                    }, {
                        text: `${this.eventInfo.name}`,
                        link: `/${this.season}/${this.eventInfo.code}`,
                        active: false,
                    }, {
                        text: `${this.player.name}`,
                        link: `/${this.season}/${this.eventInfo.code}/player/${this.player.code}`,
                        active: true,
                    }]);
                },
                getSpritePos(name) {
                    return this.$parent.getSpritePos(name);
                },
                getHDItemSpritePos(name) {
                    return this.$parent.getHDItemSpritePos(name);
                },
                getPct(dec, precision) {
                    return this.$parent.getPct(dec, precision)
                },
                getPhaseString(phase) {
                    if (phase == 3) {
                        return 'Top Cut';
                    }
                    return `Phase ${phase}`;
                },
                teamCopy() {
                    this.$parent.copyToClipboard(
                        this.$parent.getPlayerPaste(this.player)
                    );
                
                    document.getElementById('team-copy').innerText = "Copied!";
                    setTimeout(() => {
                        document.getElementById('team-copy').innerText = "Copy Team";
                    }, 2000);
                },
                toggleOpponentsCompact() {
                    this.$parent.toggleOpponentsCompact();
                },
                isOpponentsCompact() {
                    return this.$parent.opponentsCompact;
                },
                showOppTeam(phase, row) {
                    return this.shownOppTeamRow == `${phase}-${row}`;
                },
                displayOppTeam(phase, row) {
                    if (this.showOppTeam(phase, row)) {
                        this.$parent.shownOppTeamRow = '';
                    } else {
                        this.$parent.shownOppTeamRow = `${phase}-${row}`;
                    }
                },
                hideOppTeam() {
                    this.$parent.shownOppTeamRow = '';
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
                getNatureUp(nature) {
                    return this.$parent.getNatureUp(nature);
                },
                getNatureDown(nature) {
                    return this.$parent.getNatureDown(nature);
                },
                isActiveTeamsheetStyle(style) {
                    return style == this.teamsheetStyle;
                },
                setTeamsheetStyle(style) {
                    this.$parent.teamsheetStyle = style;
                    localStorage.setItem('teamsheet-style', style);
                },
            },
        },
        'pairings': {
            template: '#pairings-template',
            props: [
                'season',
                'eventInfo',
                'pairings',
                'favPairings',
                'allRounds',
                'round',
                'standings',
                'matchesComplete',
                'hideFinishedPairings',
                'totalPairings',
            ],
            created: function() {
                this.createdOrUpdated();
            },
            updated: function() {
                this.createdOrUpdated();
            },
            components: {
                'pairing-row': {
                    template: '#pairing-row-template',
                    props: [ 'pairings', 'standings', 'round', 'eventInfo', 'pairing', 'season' ],
                    methods: {
                        pairingWinClass(pairing, player) {
                            return this.$parent.pairingWinClass(pairing, player);
                        },
                        getRecordThroughRound(playerCode, round) {
                            return this.$parent.getRecordThroughRound(playerCode, round);
                        },
                    },
                },
            },
            methods: {
                createdOrUpdated() {
                    document.title = `${this.round.name} Pairings -- ${this.eventInfo.name} -- Reportworm Standings`;

                    this.setNav([{
                        text: this.$parent.getSeasonName(this.season),
                        link: `/${this.season}`,
                        active: false,
                        pass: 1,
                    }, {
                        text: `${this.eventInfo.name}`,
                        link: `/${this.season}/${this.eventInfo.code}`,
                        active: false,
                    }, {
                        text: `${this.round.name} Pairings`,
                        link: `/${this.season}/${this.eventInfo.code}/pairings/${this.round.num}`,
                        active: true,
                    }]);
                },
                pairingWinClass(pairing, player) {
                    if (!player) {
                        return '';
                    }
                    if (!pairing.winner) {
                        if (pairing.other == 'Late') {
                            return 'L';
                        }
                        if (pairing.other == 'Bye') {
                            return 'W';
                        }
                        return '';
                    }
                    if (pairing.winner == player) {
                        return 'W';
                    }
                    if (pairing.winner == 'tie') {
                        return 'T';
                    }
                    return 'L';
                },
                getRecordThroughRound(playerCode, round) {
                    let wins = 0;
                    let loss = 0;
                    let ties = 0;
                    const player = this.standings[playerCode];

                    for (let x = 0; x <= player.rounds.length; x++) {
                        if (!player.rounds[x]) {
                            continue;
                        }
                        if (player.rounds[x].round > round) {
                            continue;
                        }
                        if (player.rounds[x].res == 'W' || player.rounds[x].bye) {
                            wins++;
                        }
                        if (player.rounds[x].res == 'L' || player.rounds[x].late) {
                            loss++;
                        }
                        if (player.rounds[x].res == 'T') {
                            ties++;
                        }
                    }

                    let rec = `${wins} - ${loss}`;
                    if (ties) {
                        rec = `${rec} - ${ties}`;
                    }

                    return rec;
                },
                toggleHideFinishedPairings() {
                    this.$parent.hideFinishedPairings = !this.$parent.hideFinishedPairings;
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
            },
        },
        'country-stats': {
            template: '#country-stats-template',
            props: [ 'season', 'countryStats', 'standings', 'eventInfo', 'countryCodes' ],
            created: function() {
                document.title = `Country Stats -- ${this.eventInfo.name} -- Reportworm Standings`;

                this.setNav([{
                    text: this.$parent.getSeasonName(this.season),
                    link: `/${this.season}`,
                    active: false,
                    pass: 1,
                }, {
                    text: `${this.eventInfo.name}`,
                    link: `/${this.season}/${this.eventInfo.code}`,
                    active: false,
                }, {
                    text: "Country Stats",
                    link: `/${this.season}/${this.eventInfo.code}/countries`,
                    active: true,
                }]);
            },
            methods: {
                getCountryName(code) {
                    if (!code) {
                        return "";
                    }
                    return this.countryCodes[code.toUpperCase()] || "";
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
            },
        },
        'country': {
            template: '#country-template',
            props: [ 'season', 'countryStats', 'standings', 'eventInfo', 'countryCodes', 'countryCode', 'country' ],
            created: function() {
                document.title = `${this.country} Players -- Country Stats -- ${this.eventInfo.name} -- Reportworm Standings`;

                this.setNav([{
                    text: this.$parent.getSeasonName(this.season),
                    link: `/${this.season}`,
                    active: false,
                    pass: 1,
                }, {
                    text: `${this.eventInfo.name}`,
                    link: `/${this.season}/${this.eventInfo.code}`,
                    active: false,
                }, {
                    text: "Country Stats",
                    link: `/${this.season}/${this.eventInfo.code}/countries`,
                    active: false,
                }, {
                    text: `${this.country}`,
                    link: `/${this.season}/${this.eventInfo.code}/country/${this.countryCode}`,
                    active: true,
                }]);
            },
            components: {
                'standings-row': {
                    template: '#standings-row-template',
                    props: [ 'player', 'pcode', 'eventInfo', 'season', 'showDrop', 'alwaysShowRes' ],
                    methods: {
                        toggleFav(playerCode) {
                            this.$parent.toggleFav(playerCode);
                        },
                        isFav(playerCode) {
                            return this.$parent.isFav(playerCode);
                        },
                        getSpritePos(name) {
                            return this.$parent.getSpritePos(name);
                        },
                        getPct(dec, precision) {
                            return this.$parent.getPct(dec, precision)
                        },
                    },
                },
            },
            methods: {
                getCountryName(code) {
                    if (!code) {
                        return "";
                    }
                    return this.countryCodes[code.toUpperCase()] || "";
                },
                getSpritePos(name) {
                    return this.$parent.getSpritePos(name);
                },
                getPct(dec, precision) {
                    return this.$parent.getPct(dec, precision);
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
                toggleFav(playerCode) {
                    this.$parent.toggleFav(playerCode);
                },
                isFav(playerCode) {
                    return this.$parent.isFav(playerCode);
                },
            },
        },
        'usage': {
            template: '#usage-template',
            props: [
                'model',
                'season',
                'usage',
                'eventInfo',
                'filteredUsage',
                'monUsageSearch',
                'usageFilter',
                'usageShowMegas',
            ],
            created: function() {
                document.title = `Usage Stats -- ${this.eventInfo.name} -- Reportworm Standings`;

                this.setNav([{
                    text: this.$parent.getSeasonName(this.season),
                    link: `/${this.season}`,
                    active: false,
                    pass: 1,
                }, {
                    text: `${this.eventInfo.name}`,
                    link: `/${this.season}/${this.eventInfo.code}`,
                    active: false,
                }, {
                    text: "Usage Stats",
                    link: `/${this.season}/${this.eventInfo.code}/usage`,
                    active: true,
                }]);
            },
            methods: {
                getSpritePos(name) {
                    return this.$parent.getSpritePos(name);
                },
                getPct(dec, precision) {
                    return this.$parent.getPct(dec, precision);
                },
                sortUsage(column) {
                    return this.$parent.sortUsage(column);
                },
                getSortedClass(column) {
                    return this.$parent.getSortedClass(column);
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
                searchMonUsage(e) {
                    this.$parent.monUsageSearch = e.target.value;
                },
                clearMonSearch() {
                    this.$parent.monUsageSearch = '';
                },
                updateUsageFilter(e) {
                    this.$parent.updateUsageFilter(e.target.value);
                },
                toggleMegas() {
                    this.$parent.usageShowMegas = !this.$parent.usageShowMegas;
                },
            }
        },
        'mon': {
            template: '#mon-template',
            props: [
                'season',
                'monImgBase',
                'eventInfo',
                'mon',
                'standings',
                'filteredPlayers',
                'phaseFilter',
            ],
            created: function(self) {
                document.title = `${this.mon.name} -- Usage Stats -- ${this.eventInfo.name} -- Reportworm Standings`;

                this.setNav([{
                    text: this.$parent.getSeasonName(this.season),
                    link: `/${this.season}`,
                    active: false,
                    pass: 1,
                }, {
                    text: `${this.eventInfo.name}`,
                    link: `/${this.season}/${this.eventInfo.code}`,
                    active: false,
                }, {
                    text: "Usage Stats",
                    link: `/${this.season}/${this.eventInfo.code}/usage`,
                    active: false,
                }, {
                    text: `${this.mon.name}`,
                    link: `/${this.season}/${this.eventInfo.code}/mon/${this.mon.code}`,
                    active: true,
                }]);

                this.$parent.setFilteredPlayers(this.mon.players);

                this.resetFilters();
            },
            components: {
                'standings-row': {
                    template: '#standings-row-template',
                    props: [ 'player', 'pcode', 'eventInfo', 'season', 'showDrop', 'alwaysShowRes', 'teamKey' ],
                    methods: {
                        toggleFav(playerCode) {
                            this.$parent.toggleFav(playerCode);
                        },
                        isFav(playerCode) {
                            return this.$parent.isFav(playerCode);
                        },
                        getSpritePos(name) {
                            return this.$parent.getSpritePos(name);
                        },
                        getPct(dec, precision) {
                            return this.$parent.getPct(dec, precision)
                        },
                    },
                },
                'usage-list-icon': {
                    template: '#usage-list-icon-template',
                    props: [ 'code', 'name', 'count', 'category', 'type', 'total', 'type', 'iconclass' ],
                    emits: [ 'toggle-filter' ],
                    methods: {
                        getSpritePos(name) {
                            return this.$parent.getSpritePos(name);
                        },
                        getPct(dec, precision) {
                            return this.$parent.getPct(dec, precision)
                        },
                        toggleFilter(e) {
                            const parent = e.target.closest('tr');
                            const cb = parent.querySelector('input[type=checkbox]');

                            this.$emit('toggle-filter', {
                                type: parent.dataset.type,
                                code: parent.dataset.code,
                                name: parent.dataset.name,
                                cb: cb,
                            });
                        },
                    },
                },
            },
            methods: {
                getPct(dec, precision) {
                    return this.$parent.getPct(dec, precision)
                },
                getSpritePos(name) {
                    return this.$parent.getSpritePos(name);
                },
                toggleFilter(eventData) {
                    return this.$parent.toggleFilter(
                        eventData.type,
                        eventData.code,
                        eventData.name,
                        eventData.cb,
                        this.mon,
                    );
                },
                isFiltered() {
                    return this.$parent.isFiltered(this.mon.code);
                },
                resetFilters() {
                    // reset
                    this.$parent.resetFilters();
                    // reapply the current mon
                    this.toggleFilter({
                        type: 'teammates',
                        code: this.mon.code,
                        name: this.mon.name,
                        filter: "empty",
                    });
                },
                setNav(navData) {
                    return this.$parent.setNav(navData);
                },
                toggleFav(playerCode) {
                    this.$parent.toggleFav(playerCode);
                },
                isFav(playerCode) {
                    return this.$parent.isFav(playerCode);
                },
                updatePhaseFilter(e) {
                    this.$parent.updatePhaseFilter(e.target.value);
                    this.$parent.applyFilters(this.mon);
                },
                getFilterStr(monCode) {
                    return this.$parent.getFilterStr(monCode);
                },
            },
        },
    },
    
};
