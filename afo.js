if (typeof GAME === 'undefined') {} else {
    console.log("AFO: 2.0.2")

    const delay = (ms) => new Promise(res => setTimeout(res, ms));
    const playerListCon = $("#player_list_con");
    const enemySelector = ".player button[data-quick=1]:not(.initial_hide_forced)";
    const STORAGE_KEY = 'AFO_STATE';

    const DEFAULT_STATE = {
        main: {
            pvm: false,
            pvp: false,
            lpvm: false,
            res: false,
            code: false
        },
        pvm: {
            active: false,
            arena: false,
            code: true,
            codeAcc: false,
            subka: true,
            subka_type: 0,
            multifight: true,
            checkSSJ: true,
            senzu: 'auto',
            bless: false,
            buff1: false, buff2: false, buff3: false, buff4: false, buff5: false, buff6: false,
            buff7: false, buff8: false, buff9: false, buff10: false, buff11: false, buff12: false,
            buff13: false, buff14: false, buff15: false, buff16: false, buff17: false, buff18: false
        },
        pvp: {
            active: false,
            code: true,
            codeAcc: false,
            fightAccount: false,
            daily: false,
            higherRebornAvoid: true,
            empWars: true,
            clanWars: true,
            clanWarList: '',
            speed: 100
        },
        lpvm: {
            active: false,
            born: 2,
            limit: false
        },
        res: {
            active: false
        },
        code: {
            active: false,
            acc: false,
            zast: false,
            b1: false,
            b2: false,
            whatToTrain: 1,
            trainTime: 1
        }
    };

    /* =========================================================================
       ================ CENTRALIZED STATE & PERSISTENCE ENGINE =================
       ========================================================================= */
    const STATE = {
        // Load persisted data or default fallback
        load() {
            const raw = localStorage.getItem(STORAGE_KEY);
            let savedData = {};

            if (raw) {
                try {
                    savedData = JSON.parse(raw);
                } catch (e) {
                    console.error("AFO: Error parsing saved local storage state.", e);
                }
            }

            // Deep merge saved values over defaults
            const merged = $.extend(true, {}, DEFAULT_STATE, savedData);

            this.cfg = merged;
        },

        // Persist current cfg state to localStorage
        save() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cfg));
        },

        // Synchronize DOM panel views and indicator statuses with current state
        syncUI() {
            // Main Panel Visibilities
            $("#main_Panel").toggle(true);

            $('.afo-sub-panel').each(function () {
                const $panel = $(this);
                const panelKey = $panel.data('panel');

                // Panel Visibility
                $panel.toggle(STATE.cfg.main[panelKey]);
            });
            
            $('.afo-panel').each(function () {
                const $panel = $(this);
                const panelKey = $panel.data('panel');
                const moduleState = STATE.cfg[panelKey];

                if (!moduleState) return;

                // Sync all toggle buttons inside this panel
                $panel.find('.panel-toggle').each(function () {
                    const $btn = $(this);
                    const stateKey = $btn.data('state');
                    const isActive = !!moduleState[stateKey];

                    //console.log("panel: " + panelKey + " state: " + stateKey + isActive)
                    $btn.find('.panel_status')
                        .text(isActive ? 'On' : 'Off')
                        .toggleClass('green', isActive)
                        .toggleClass('red', !isActive);
                });

                // Sync all inputs inside this panel
                $panel.find('[data-input]').each(function () {
                    const inputKey = $(this).data('input');
                    if (moduleState[inputKey] !== undefined) {
                        $(this).val(moduleState[inputKey]);
                    }
                });
            });

            // Handle conditional visibility rules
            $('.pvpCODE_konto').toggle(!!STATE.cfg.pvp.code);
            $('.pvmCODE_konto').toggle(!!STATE.cfg.pvm.code);
            $('.resp_bh').toggle(!!STATE.cfg.pvm.bless);
        },

        stopAllExcept(moduleKey) {
            if (moduleKey !== 'pvp') this.cfg.pvp.active = false;
            if (moduleKey !== 'pvm') this.cfg.pvm.active = false;
            if (moduleKey !== 'res') this.cfg.res.active = false;
            if (moduleKey !== 'lpvm') this.cfg.lpvm.active = false;
            if (moduleKey !== 'code') this.cfg.code.active = false;
            this.save();
            this.syncUI();
        }
    };

    // Initialize State from Storage / Defaults
    STATE.load();

    let Pog = setInterval(() => {
            clearInterval(Pog);

            function createPanel() {
                const afoCSS = `
                    .afo-panel {
                        background: rgba(0,0,0,0.9);
                        position: fixed;
                        top: 250px;
                        left: 80%;
                        z-index: 9999;
                        width: 150px;
                        padding: 1px;
                        border-radius: 5px;
                        border-style: solid;
                        border-width: 7px 8px 7px 7px;
                        display: none;
                        user-select: none;
                        color: #333333;
                    }
                    .afo-section {
                        position: absolute;
                        top: -27px;
                        left: -7px;
                        background: rgba(0,0,0,0.9);
                        filter: hue-rotate(196deg);
                        background-size: 100% 100%;
                        width: 150px;
                        cursor: all-scroll;
                    }
                    .afo-button, .pvm_killed {
                        cursor: pointer;
                        text-align: center;
                        border-bottom: solid gray 1px;
                        color: white;
                    }
                    .afo-input {
                        text-align: center;
                        border-bottom: solid gray 1px;
                        color: white;
                    }
                    .afo-input-wrap {
                        text-align: center;
                        border-bottom: solid gray 1px;
                        color: white;
                    }
                    .afo-input {
                        width: 120px;
                        margin-left: -2px;
                        background: grey;
                        text-align: center;
                        font-size: 16;
                    }
                    .afo-select {
                      width: 100%;
                      margin: 2px 0;
                      display: flex;
                      justify-content: center;
                    }

                    .afo-select select {
                      appearance: none;
                      width: 100%;
                      height: 28px; /* Slimmed height */
                      padding: 0 20px;

                      text-align: center;
                      text-align-last: center;
                      -moz-text-align-last: center;

                      background-color: #0c0c0c;

                      color: #00ff00;
                      font-size: 14px;
                      font-weight: bold;
                      font-family: inherit;

                      border: 1px solid #333333;
                      border-radius: 2px;
                      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.9);

                      cursor: pointer;
                      outline: none;
                    }

                    .afo-select select:hover,
                    .afo-select select:focus {
                      border-color: #555555;
                      background-color: #161616;
                    }

                    .afo-select select option {
                      background-color: #111111;
                      color: #ffffff;
                      text-align: center;
                    }
                    .afo-input input::placeholder { color: #4b4b4b; }
                    #res_Panel ul {margin-left:-30px; color:white; margin:7px 0px 5px 0px; padding: 0px; text-align: center;}
                `;

                let afoHtml = `
                  <div id="main_Panel" class="afo-panel" data-panel="main">
                    <div class="sekcja afo-section main_dragg">ALL FOR ONE</div>
                    <div class='afo-button panel-toggle' data-state="pvm">
                      PVM<b class='panel_status red'>Off</b>
                    </div>
                    <div class='afo-button panel-toggle' data-state="pvp">
                      PVP<b class='panel_status red'>Off</b>
                    </div>
                    <div class='afo-button panel-toggle' data-state="lpvm">
                      Listy<b class='panel_status red'>Off</b>
                    </div>
                    <div class='afo-button panel-toggle' data-state="res">
                      Zbierajka<b class='panel_status red'>Off</b>
                    </div>
                    <div class='afo-button panel-toggle' data-state="code">
                      Kody<b class='panel_status red'>Off</b>
                    </div>
                  </div>

                  <div id="pvm_Panel" class="afo-panel afo-sub-panel" data-panel="pvm">
                    <div class="sekcja afo-section pvm_dragg">SPAWN MOBKóW</div>
                    <div class="afo-button panel-toggle" data-state="active">
                      RESP <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="arena">
                      Arena <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="code">
                      Kody <b class="panel_status">On</b>
                    </div>
                    <div class="afo-button panel-toggle pvmCODE_konto" data-state="codeAcc">
                      Konto <b class="panel_status">Off</b>
                    </div>  
                    <div class="afo-button panel-toggle" data-state="subka">
                      Subka <b class="panel_status">On</b>
                    </div>
                    <div class="select_input afo-select">
                      <select id="pvm_born" data-input="subka_type">
                        <option value="0">Ostateczna</option>
                        <option value="1">x20</option>
                      </select>
                    </div>          
                    <div class="afo-button panel-toggle" data-state="multifight">
                      Multiwalka <b class="panel_status">On</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="checkSSJ">
                      SSJ <b class="panel_status">On</b>
                    </div>
                    <div class="afo-button">SENZU</div>
                    <div class="select_input afo-select">
                      <select id="pvm_senzu" data-input="senzu">
                        <option value="auto">AUTO</option>
                        <option value="blue">BLUE</option>
                        <option value="green">GREEN</option>
                        <option value="purple">PURPE</option>
                        <option value="yellow">YELLOW</option>
                        <option value="red">RED</option>
                        <option value="magic">WYCIĄG</option>
                      </select>
                    </div>
                    <div class="afo-button panel-toggle" data-state="bless">
                      BŁOGO <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff1">SMOK<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff2">5% EXP<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff3">5% MOC<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff4">150K MAX<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff5">5% MOC<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff6">5% PSK<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff7">200% EXP<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff8">500 LVL<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff9">500% EXP<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff10">25% MOC<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff11">100% Limit<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff12">100% Limit<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff13">200% Przyrost<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff14">300% Przyrost<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff15">5% kod<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff16">5 Min cd pvp <b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff17">15% szybsze zbieranie<b class="panel_status">Off</b></div>
                    <div class="afo-button resp_bh panel-toggle" data-state="buff18">15% więcej szansy na zebranie<b class="panel_status">Off</b></div>
                  </div>

                  <div id="pvp_Panel" class="afo-panel afo-sub-panel" data-panel="pvp">
                    <div class="sekcja afo-section pvp_dragg">PVP</div>
                    <div class="afo-button panel-toggle" data-state="active">
                      PVP <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="code">
                      Kody <b class="panel_status">On</b>
                    </div>
                    <div class="afo-button panel-toggle pvpCODE_konto" data-state="codeAcc">
                      Konto <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="fightAccount">
                      Obijaj Konto <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="daily">
                      Daily <b class="panel_status">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="higherRebornAvoid">
                      Unikaj borny <b class="panel_status">On</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="empWars">
                      Wojny Imp <b class="panel_status">On</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="clanWars">
                      Wojny Klanowe <b class="panel_status">On</b>
                    </div>
                    <div class="afo-input-wrap pvp-war-list">
                      <input class="afo-input" type="text" name="pvp_capt" placeholder="Lista wojen" data-input="clanWarList" value="" />
                    </div>
                    <div class="afo-input-wrap pvp-speed">
                      <input class="afo-input" type="number" name="speed_capt" placeholder="Szybkość 10-100" data-input="speed" value="100" min="10" max="100" />
                    </div>
                  </div>

                  <div id="lpvm_Panel" class="afo-panel afo-sub-panel" data-panel="lpvm">
                    <div class="sekcja afo-section lpvm_dragg">LISTY GOŃCZE</div>
                    <div class='pvm_killed'>Wykonane listy: <b>0</b></div>
                    <div class="afo-button panel-toggle" data-state="active">
                      START<b class="panel_status red">Off</b>
                    </div>
                    <div class="select_input afo-select">
                      <select id="lpvm_born" data-input="born">
                        <option value="2">G-Born</option>
                        <option value="3">U-Born</option>
                        <option value="4">S-Born</option>
                        <option value="5">H-Born</option>
                        <option value="6">M-Born</option>
                      </select>
                    </div>
                    <div class="afo-button panel-toggle" data-state="limit">
                      Limit <b class="panel_status red">Off</b>
                    </div>
                    <div class='afo-input-wrap'>
                      <input class='afo-input' type='number' placeholder="Enter text" name='lpvm_capt' value='60' />
                    </div>
                  </div>

                  <div id="res_Panel" class="afo-panel afo-sub-panel" data-panel="res">
                    <div class="sekcja afo-section res_dragg">SUROWCE</div>
                    <div class="afo-button panel-toggle" data-state="active">
                      ZBIERAJ<b class="panel_status red">Off</b>
                    </div>
                    <div class="bt_cool" style="text-align:center; color:white;"></div>
                      <ul></ul>
                  </div>

                  <div id="code_Panel" class="afo-panel afo-sub-panel" data-panel="code">
                    <div class="sekcja afo-section code_dragg">Kody</div>
                    <div class="afo-button panel-toggle" data-state="active">
                      KODY<b class="panel_status red">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="acc">
                      Konto<b class="panel_status red">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="zast">
                      Zastępstwa<b class="panel_status red">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="b1">
                      Błogo 250% tren<b class="panel_status red">Off</b>
                    </div>
                    <div class="afo-button panel-toggle" data-state="b2">
                      Błogo 5% kod<b class="panel_status red">Off</b>
                    </div>
                    <div class='select_input afo-select'>
                      <select id='code_whattotrain' data-input="whatToTrain">
                        <option value='1'>Siła</option>
                        <option value='2'>Szybkość</option>
                        <option value='3'>Wytrzymałość</option>
                        <option value='4'>Siła Woli</option>
                        <option value='5'>Energia Ki</option>
                        <option value='6'>Wtajemniczenie</option>
                      </select>
                    </div>
                    <div class='select_input afo-select'>
                      <select id='code_traintime' data-input="trainTime">
                        <option value='1'>1 godz.</option>
                        <option value='2'>2 godz.</option>
                        <option value='3'>3 godz.</option>
                        <option value='4'>4 godz.</option>
                        <option value='5'>5 godz.</option>
                        <option value='6'>6 godz.</option>
                        <option value='7'>7 godz.</option>
                        <option value='8'>8 godz.</option>
                        <option value='9'>9 godz.</option>
                        <option value='10'>10 godz.</option>
                        <option value='11'>11 godz.</option>
                        <option value='12'>12 godz.</option>
                      </select>
                    </div>
                  </div>
                `;

                $('head').append(`<style>${afoCSS}</style>`);
                $("body").append(afoHtml);

                // Make draggable
                $("#main_Panel, #pvp_Panel, #pvm_Panel, #res_Panel, #lpvm_Panel, #code_Panel").each(function() {
                    const handle = "." + $(this).attr("id").replace("_Panel", "_dragg");
                    $(this).draggable({ handle });
                });

                // Sync initial state with render
                STATE.syncUI();

                // Side-effect actions per panel/key (Optional - keeps main click handler clean)
                const panelHooks = {
                    pvm: {
                        active(val) { if (val) { RESP.action();} }
                    },
                    pvp: {
                        active(val) { if (val) { STATE.stopAllExcept('pvp'); PVP.run(); } }
                    },
                    lpvm: {
                        active(val) { if (val) { STATE.stopAllExcept('lpvm'); LPVM.Start(); } }
                    },
                    res: {
                        active(val) { 
                            if (val && Object.entries(GAME.map_mines.mine_data).length > 0) {
                                RES.loc = GAME.char_data.loc;
                                RES.Start();
                            } else {
                                $(".bt_cool").html("");
                                clearTimeout(RES.cdt);
                            }
                        }
                    },
                    code: {
                        active(val) {
                            if (val) {
                                STATE.stopAllExcept('code');
                                CODE.start();
                                GAME.socket.emit('ga', {a: 12, page: 10, used: 1});
                            } 
                        }
                    }
                };

                // Universal Click Handler (Works for PVP, PVM, and any future panel)
                $(document).on('click', '.afo-panel .panel-toggle', function () {
                    const $panel = $(this).closest('.afo-panel');
                    const panel = $panel.data('panel'); // 'pvp', 'pvm', etc.
                    const key = $(this).data('state');  // 'active', 'autoHeal', etc.

                    if (!panel || !key || !STATE.cfg[panel]) return;

                    // Mutate state dynamically (e.g. STATE.cfg.pvm.active = !STATE.cfg.pvm.active)
                    STATE.cfg[panel][key] = !STATE.cfg[panel][key];

                    //console.log("state, panel: "+ panel + " key: " + key + STATE.cfg[panel][key])
                    // Trigger panel-specific side effects if defined
                    if (panelHooks[panel]?.[key]) {
                        panelHooks[panel][key](STATE.cfg[panel][key]);
                    }

                    STATE.save();
                    STATE.syncUI();
                });

                // Universal Input Handler
                $(document).on('change input', '.afo-panel [data-input]', function () {
                    const $panel = $(this).closest('.afo-panel');
                    const panel = $panel.data('panel');
                    const key = $(this).data('input');

                    if (panel && key && STATE.cfg[panel]) {
                        STATE.cfg[panel][key] = $(this).val();
                        STATE.save();
                    }
                });
               
                $(document).bind('keydown', '1', function() {
                    if (JQS.chm.is(":focus") == false) {
                        if (STATE.cfg.main.pvm) {
                            $('#pvm_Panel .afo-button[data-state="active"]').click();
                        }
                    }
                    return false;
                });

                $('#lpvm_Panel .pvm_killed').click(() => {
                    LPVM.pvm_killed = 0;
                    LPVM.UpdateKilledCounter(LPVM.pvm_killed);
                });

                $("body").on("click", "#res_Panel .select_mine", function() {
                    if (!STATE.cfg.res.active) {
                        RES.refresh_mines = true;
                        RES.mined_id = [];
                        $('.select_mine').prop('checked', false);
                        $(this).prop('checked', true);
                        $('#res_Panel .select_mine:checked').each(function() {
                            id = parseInt($(this).val());
                            RES.mined_id.push(id);
                        });
                    } else {
                        $(this).click();
                        GAME.komunikat("Zatrzymaj najpierw skrypt!");
                    }
                });

                $('#lpvm_Panel .afo-input').change((e) => {
                    LPVM.limit2 = parseInt($(e.target).val());
                });

            }(function() {
                let a;

                function f() {
                    if (!a) a = Object.keys(GAME).find(z => GAME[z] && GAME[z]['1_1']);
                    return a;
                }
                Object.defineProperty(GAME, 'mapcell', {
                    get: function() {
                        return GAME[f()];
                    }
                });
            })();
            GAME.emit = function(order, data, force) {
                if (!is_loading || force) {
                    this.load_start();
                    this.socket.emit(order, data);
                } else if (this.debug) console.log('failed order', order, data);
            };
            GAME.emitOrder = function(data, force = false) {
                this.emit('ga', data, force);
            };

/*
=========================================================================
=========================== PVP =========================================
=========================================================================
*/
            let PVP = {
                waitAttack: 60,
                waitMove: 60,
                loc: 0,
                route: [1,2,3,4],
                startTime: false,
                routeIndex: 0,
                routeStart: true,
                adimp: false,
                tele: false,
                pendingFieldResolve: null
            };
            PVP.specialTiles = {
                "14,14,1": "nextLocation",
                "14,14,2": "nextLocation",
                "14,14,3": "nextLocation",
                "14,14,4": "nextLocation",
                "8,5,1": "checkDaily",
                "10,7,2": "checkDaily",
                "10,6,3": "checkDaily",
                "9,10,4": "checkDaily",
                "4,8,1": "go_down",
                "4,10,1": "go_down",
                "8,4,4": "go_down",
                "8,6,4": "go_down",
                "12,7,1": "go_down",
                "12,9,1": "go_down",
                "7,13,3": "go_down",
                "8,5,2": "go_down",
                "8,7,2": "go_down",
                "3,9,5": "go_down",
                "8,5,4": "go_left",
                "8,7,4": "go_left",
                "5,11,1": "go_up",
                "5,10,1": "go_up",
                "5,9,1": "go_up",
                "5,8,1": "go_up",
                "8,6,2": "go_right",
                "8,8,2": "go_right",
                "2,11,3": "cofanie"
            };
            PVP.run = async () => {
                while (STATE.cfg.pvp.active) {
                    if (GAME.char_data.empire == 0 || GAME.is_training) {
                        if (STATE.cfg.pvp.fightAccount) {
                          await PVP.change_char_to_next();
                          continue;
                        }
                        STATE.cfg.pvp.active = false;
                        STATE.save();
                        STATE.syncUI();
                        break;
                    }

                    await PVP.check_all();

                    if (!STATE.cfg.pvp.fightAccount && await PVP.wait_next_round()) continue;

                    await PVP.kill_players();

                    await PVP.move();
                }
            };
            PVP.change_char_to_next = async () => {
                PVP.routeStart = false;
                const char_list = [...document.querySelectorAll('#char_list_con li')].map(li => Number(li.dataset.char_id));
                const char_index = char_list.indexOf(GAME.char_data.id)

                if (char_index == char_list.length - 1){ 
                  next_char_id = char_list[0]
                } else {
                  next_char_id = char_list[char_index + 1]
                }
                if (GAME.char_data.empire == 0) next_char_id = char_list[0]; 

                GAME.emitOrder({a:5});
                await delay(500);
                GAME.emitOrder({a:2,char_id:next_char_id})
                await delay(500);
                GAME.page_switch('game_map');
                await delay(500);
                GAME.emitOrder({a:39,type:0});
                await delay(500);
            };
            PVP.check_all = async () => {
                while($("#ewar_list").text().includes("--:--:--")) {
                    await delay(1000);
                }
                await PVP.check_code()
                await PVP.check_emp_wars()
                await PVP.check_clan_wars()
            };
            PVP.wait_next_round = async () => {
                if (!PVP.routeStart) {
                    return false;
                }

                if (!PVP.startTime) {
                    PVP.startTime = Date.now();
                    PVP.routeStart = false;
                    return false;
                }

                const elapsed = Math.floor((Date.now() - PVP.startTime) / 1000);

                if (elapsed < 305) {
                    console.log('PVP czekam jeszcze: %ss', 305 - elapsed);
                    await delay(5000);
                    return true;
                }

                if (GAME.debug) console.log('Full route done in: %s', elapsed);
                PVP.routeStart = false;
                PVP.startTime = Date.now();

                return false;
            };
            PVP.kill_player = async () => {
                const enemies = playerListCon.find(enemySelector);

                if (enemies.length > 0) {
                    enemies.eq(0).click();
                }

                await delay(PVP.waitAttack);
            };
            PVP.kill_players = async () => {
                let prev_enemy_count = 0;
                let repeat_counter = 0;
                while (true) {
                    if (!STATE.cfg.pvp.active) return;

                    if (is_loading) {
                        await delay(20);
                        continue;
                    }

                    const loadMoreBtn = playerListCon.find("button[data-option='load_more_players']");;
                    const enemies = playerListCon.find(enemySelector);
                    if (loadMoreBtn.length) {
                        loadMoreBtn.click();
                        await delay(150);
                        continue;
                    }
                    const enemies_count = enemies.length; 

                    if (enemies_count === 0) {
                        return; 
                    }

                    if (enemies_count == prev_enemy_count ) {
                        repeat_counter++
                    } else {
                        repeat_counter = 0;
                    }

                    if (repeat_counter >= 5) {
                        if (GAME.debug) console.log('attack stuck: '+repeat_counter+' ec: '+enemies_count)
                        repeat_counter = 0;
                        GAME.emitOrder({a: 3, vo: GAME.map_options.vo});
                        await delay(1000) 
                    }
                    prev_enemy_count = enemies_count;

                    enemies.eq(0).click();

                    GAME.socket.emit('ga', {a: 4,dir: -1});
                    await delay(PVP.waitAttack / PVP.WSPP());
                }
            };
            PVP.move = async () => {
                if (!STATE.cfg.pvp.active) return;

                const {x,y} = GAME.char_data;
                await PVP.check_location()

                if (PVP.loc === 7) {
                    if (GAME.char_data.last_map) await PVP.zejdz();
                    PVP.tele = true;
                    return PVP.teleport();
                }

                // check special tiles first
                const action = PVP.specialTiles[`${x},${y},${PVP.loc}`];
                if (action) return PVP[action]()

                // default serpentine
                await PVP.go(x,y)

            };
            PVP.check_code = async () => {
                if (!STATE.cfg.pvp.code) return;

                if (GAME.trainupnotisend) {
                    //check ssj
                    if ($('#ssj_status').text() == "--:--:--") {
                        GAME.socket.emit('ga', {
                            a: 18,
                            type: 6
                        });
                        await delay(1000)
                    }
                    if (GAME.quick_opts.ssj && !GAME.ssj) {
                        GAME.socket.emit('ga', {
                            a: 18,
                            type: 5,
                            tech_id: GAME.quick_opts.ssj[0]
                        });
                        await delay(1000)
                    } 
                    
                    if (!GAME.is_training) {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 2,
                            stat: 1,
                            duration: 1
                        });
                        await delay(1600)
                    }
                    if(STATE.cfg.pvp.codeAcc) {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 5,
                            multi: ':checked',
                            apud: 'vzaaa'
                        });
                    } else {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 5,
                            apud: 'vzaaa'
                        });
                    }
                    await delay(1600)
                    GAME.socket.emit('ga', {
                        a: 8,
                        type: 3
                    });
                }
            };

            PVP.check_clan_wars = async () => {
                if (!STATE.cfg.pvp.clanWars) return;
                if (GAME.char_data.klan_id == 0) return;
                if (!GAME.hasClanLaw('warlord')) return;

                const count = STATE.cfg.pvp.clanWarList.split(";").length;
                const maxClanWars = GAME.klan_data.s4 + GAME.klan_data.s4u + 1

                if (count > 0 && GAME.char_data.klan_rent == 0 && GAME.clan_wars.length < maxClanWars && GAME.clan_wars.length < count) {
                    GAME.emitOrder({
                        a: 39,
                        type: 24,
                        shorts: STATE.cfg.pvp.clanWarList
                    });
                    await delay(500); 
                }
            };
            PVP.check_imp = () => {
                return $("#empire_heroes .activity")
                    .slice(0, 3)
                    .map(function() {
                        const charId = $(this).find("b[data-option='show_player']").attr("data-char_id");
                        return parseInt(charId, 10);
                    })
                    .get(); 
            };
            PVP.check_imp2 = () => {
                return $("#empire_efrags .activity")
                    .slice(0, 3)
                    .map(function() {
                        const charId = $(this).find("b[data-option='show_player']").attr("data-char_id");
                        return parseInt(charId, 10);
                    })
                    .get(); 
            };
            PVP.check_emp_wars = async () => {
                if (!STATE.cfg.pvp.empWars) return;
            
                if (!PVP.adimp) {
                    GAME.emitOrder({
                        a: 50,
                        type: 0,
                        empire: GAME.char_data.empire
                    });
                    PVP.adimp = true;
                    await delay(500);
                }
            
                const aimp = $("#e_admiral_player").find("[data-option=show_player]").attr("data-char_id");
                const imp = $("#leader_player").find("[data-option=show_player]").attr("data-char_id");
                const isAuthorized = PVP.check_imp().includes(GAME.char_id) || 
                                     PVP.check_imp2().includes(GAME.char_id) || 
                                     imp == GAME.char_id || 
                                     aimp == GAME.char_id;
            
                if (!isAuthorized) return;
            
                const myEmpire = GAME.char_data.empire;
            
                for (let targetEmpire = 1; targetEmpire <= 4; targetEmpire++) {
                    const alreadyAtWar = GAME.emp_enemies.includes(targetEmpire);
                    const isMyEmpire = myEmpire === targetEmpire;
            
                    if (!alreadyAtWar && !isMyEmpire) {
                        if (GAME.debug) console.log(`Starting war with Empire ${targetEmpire}...`);
                        GAME.emitOrder({
                            a: 50,
                            type: 7,
                            target: targetEmpire
                        });
                        
                        await delay(500); 
                    }
                }
            };
            PVP.pressX = () => {
                document.dispatchEvent(new KeyboardEvent('keydown', {
                    key: 'x',
                    code: 'KeyX',
                    keyCode: 88,
                    which: 88,
                    bubbles: true
                }));
            }
            PVP.proceedQuest = async () => {
                while (true){
                    const key = `${GAME.char_data.x}_${GAME.char_data.y}`;
                    if (!(key in GAME.map_quests)) return;
                    if (GAME.map_quests[key][0] === false) return;

                    PVP.pressX()
                    await delay(500);
                    if (JQS.qcc.is(':visible') && document.getElementById("quest_con").querySelector(".quest_desc .red3")) return;
              
                }
            };
            PVP.checkDaily = async () => {
                if (STATE.cfg.pvp.daily && PVP.loc == GAME.char_data.empire) await PVP.proceedQuest(); 
                return PVP.go(GAME.char_data.x,GAME.char_data.y);
            };
            PVP.nextLocation = async () => {
                await PVP.zejdz();
                PVP.routeIndex = PVP.route.indexOf(PVP.loc) + 1; 
                if (PVP.routeIndex >= PVP.route.length) {
                    PVP.routeIndex = 0;
                    PVP.routeStart = true
                    if (STATE.cfg.pvp.fightAccount) await PVP.change_char_to_next();
                }
            };
            PVP.zejdz = async () => {
                GAME.emitOrder({
                    a: 16
                });
                await delay(500); 
                while (!GAME.maploaded || is_loading) {
                    console.log('maploaded: ' + GAME.maploaded + ' is_loading: ' + is_loading)
                    GAME.page_switch('game_map');
                    await delay(500); 
                }
            };
            PVP.teleport = async () => {
                if (PVP.tele) {
                    GAME.emitOrder({
                        a: 50,
                        type: 5,
                        e: PVP.route[PVP.routeIndex]
                    });
                    await delay(800); 
                    while (!GAME.maploaded || is_loading) {
                        console.log('maploaded: ' + GAME.maploaded + ' is_loading: ' + is_loading)
                        GAME.page_switch('game_map');
                        await delay(500); 
                    }
                    PVP.tele = false;
                } 
            };
            PVP.check_location = () => {
                if (GAME.char_data.loc == 351) {
                    PVP.loc = 4;
                    return;
                }
                if (GAME.char_data.loc == 350) {
                    PVP.loc = 3;
                    return;
                }
                if (GAME.char_data.loc == 349) {
                    PVP.loc = 2;
                    return;
                }
                if (GAME.char_data.loc == 348) {
                    PVP.loc = 1;
                    return;
                }
                PVP.loc = 7;
            };
            PVP.cofanie = async () => {
                while (GAME.char_data.x < 7) {
                    await PVP.go_right()
                }
                await PVP.go_down();
            };
            PVP.goDir = async (dir) => {
                GAME.emitOrder({
                    a: 4,
                    dir: dir,
                    vo: GAME.map_options.vo
                });
            
                await new Promise((resolve) => {
                    const timeoutId = setTimeout(() => {
                        if (GAME.debug) console.log('move timeout x: '+ GAME.char_data.x+' y: '+GAME.char_data.y);
                        PVP.pendingFieldResolve = null;
                        resolve();
                    }, 200);

                    PVP.pendingFieldResolve = () => {
                        clearTimeout(timeoutId);
                        PVP.pendingFieldResolve = null;
                        resolve();
                    };
                });
                await delay(PVP.waitMove / PVP.WSPP());
            };
            PVP.go  = async (x,y) => {
                const maxX = 14;
                const minX = 2;

                if (y % 2 === 0) {
                    if (x < maxX) await PVP.go_right();
                    else await PVP.go_down();
                } else {
                    if (x > minX) await PVP.go_left();
                    else await PVP.go_down();
                }
            }
            PVP.go_down  = () => PVP.goDir(1);
            PVP.go_up    = () => PVP.goDir(2);
            PVP.go_right = () => PVP.goDir(7);
            PVP.go_left  = () => PVP.goDir(8);

            PVP.WSPP = () => {
                let speed = STATE.cfg.pvp.speed;
                if (speed < 10) speed = 10;
                if (speed > 100) speed = 100;
                if ($("#pvp_Panel input[name=speed_capt]").val() == '') speed = 100;
                return speed / 100;
            };
            PVP.HandleSockets = function(res) {
                if (!STATE.cfg.pvp.active) return;

                if (res.a == 602 && PVP.pendingFieldResolve) {
                    PVP.pendingFieldResolve()
                }

            }
            GAME.socket.on('gr', function(msg) {
                PVP.HandleSockets(msg);
            });

            GAME.parseListPlayer_o = GAME.parseListPlayer;
            GAME.parseListPlayer = function (entry, pvp_master) {
                if (entry.data) {
                    const pd = entry.data;
                    if (STATE.cfg.pvp.higherRebornAvoid) {
                        if (pd.reborn > GAME.char_data.reborn && pd.reborn > 3){
                            return '';
                        }
                   }
                }
                return GAME.parseListPlayer_o(entry, pvp_master);
            };
            GAME.parsePlayerShadow_o = GAME.parsePlayerShadow;
            GAME.parsePlayerShadow = function (data, pvp_master) {
                const entry = data.data;
                if (entry.data) {
                    const pd = entry.data;
                    if ( STATE.cfg.pvp.higherRebornAvoid && pd.reborn > GAME.char_data.reborn && pd.reborn > 3){return '';}
                }
                if (GAME.map_options.vo[4] == 0) return '';
                return GAME.parsePlayerShadow_o(data, pvp_master)
            };

/*
=========================================================================
=========================== PVM =========================================
=========================================================================
*/

            let RESP = {
                active: false,
                checkFailedCount: 0,
                delay: GAME.char_id === 31151 ? 10 : 100,
                CONF_PURPLE_AMOUNT: 30,
                arenaCheck: 0,
                SENZU_IDS: {
                    blue: 1244,
                    green: 1242,
                    purple: 1259,
                    yellow: 1260,
                    red: 1243,
                    magic: 1309
                }
            };

            RESP.checkArena = async () => {
                if (!STATE.cfg.pvm.arena) return;

                if (Date.now() - RESP.arenaCheck < 60000) return;

                GAME.socket.emit('ga', {a: 46,type: 0});
                await delay(300);

                while (GAME.timed == 0) {
                    const opponents = $("#arena_players").find('.player button[data-option="arena_attack"][data-quick="1"]:not(.initial_hide_forced)');
                    if (opponents.length === 0) break;
                    const opponent = parseInt(opponents.first().attr("data-target"), 10);

                    GAME.socket.emit('ga', {
                        a: 46,
                        type: 1,
                        target: opponent,
                        quick: 1
                    });

                    await delay(100);
                }

                RESP.arenaCheck = Date.now()
            };
            RESP.check_ssj = async () => {
                if (!STATE.cfg.pvm.checkSSJ) return;

                if ($('#ssj_status').text() == "--:--:--") {
                    await delay(500)
                    GAME.socket.emit('ga', {
                        a: 18,
                        type: 6
                    });
                }
                if (GAME.quick_opts.ssj && !GAME.ssj) {
                    await delay(500)
                    GAME.socket.emit('ga', {
                        a: 18,
                        type: 5,
                        tech_id: GAME.quick_opts.ssj[0]
                    });
                    await delay(500)
                } 
            };
            RESP.check_code = async () => {
                if (!STATE.cfg.pvm.code) return;

                if (GAME.trainupnotisend) {
                    if (!GAME.is_training) {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 2,
                            stat: 1,
                            duration: 1
                        });
                        await delay(1600)
                    }
                    if(STATE.cfg.pvm.codeAcc) {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 5,
                            multi: ':checked',
                            apud: 'vzaaa'
                        });
                    } else {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 5,
                            apud: 'vzaaa'
                        });
                    }
                    await delay(1600)
                    GAME.socket.emit('ga', {
                        a: 8,
                        type: 3
                    });
                }
            };
            RESP.checkSub = async () => {
                if (!STATE.cfg.pvm.subka) return;

                if ($("#doubler_bar").css("display") === "none" || GAME.doubler_end * 1000 - Date.now() < 1800) {
                    await delay(3800)
                    GAME.socket.emit(`ga`, {
                        a: 12,
                        type: 19,
                        iid: GAME.quick_opts.sub[STATE.cfg.pvm.subka_type].id
                    });
                }
            };
            RESP.check_all = async () => {
                await RESP.checkArena()
                await RESP.check_ssj()
                await RESP.check_code()
                await RESP.checkSub()
            };
            RESP.action = async (fmId = GAME.field_mob_id) => {
                if (STATE.cfg.pvm.active) {
                    RESP.active = true;
                    await RESP.check_all()
                    const check_bless = await RESP.check_bless()

                    if (!check_bless) {
                        if (STATE.cfg.pvm.multifight) {
                          return RESP.fightMulti(fmId);
                        }
                        while (await RESP.IdMobsExist(0)) {
                            await RESP.qmattacko()
                            await delay(51)
                        }
                        await delay(90)
                        await RESP.spawn()
                        return RESP.action()
                    }

                    await delay(1700)
                    kom_clear();
                    RESP.action()
                }
            };
            RESP.IdMobsExist = (fmId) => {
                const fm = GAME.field_mobs
                if (!fm) return false;

                return fm[fmId].ranks.some(val => val > 0);
            };
            RESP.qmattacko = () => {
                GAME.socket.emit('ga', {
                    a: 7,
                    order: 2,
                    quick: 1,
                    fo: GAME.map_options.ma
                });
            }
            RESP.fightMulti = (num = 0) => {
                GAME.socket.emit('ga', {
                    a: 13,
                    mob_num: num,
                    fo: GAME.map_options.ma
                });
                GAME.socket.emit('ga', {a: 4,dir: -1});
            }
            RESP.spawn = () => {
                GAME.socket.emit('ga', {
                    a: 444,
                    max: GAME.spawner[0],
                    ignore: GAME.spawner[1]
                });
            };
            RESP.check_bless = () => {
                var błogo1 = $("#ekw_page_items").find("div[data-base_item_id=1801]").attr("data-item_id");
                var błogo2 = $("#ekw_page_items").find("div[data-base_item_id=1628]").attr("data-item_id");
                var błogo3 = $("#ekw_page_items").find("div[data-base_item_id=1630]").attr("data-item_id");
                var błogo4 = $("#ekw_page_items").find("div[data-base_item_id=1796]").attr("data-item_id");
                var błogo5 = $("#ekw_page_items").find("div[data-base_item_id=1794]").attr("data-item_id");
                var błogo6 = $("#ekw_page_items").find("div[data-base_item_id=1792]").attr("data-item_id");
                var błogo7 = $("#ekw_page_items").find("div[data-base_item_id=1790]").attr("data-item_id");
                var błogo8 = $("#ekw_page_items").find("div[data-base_item_id=1745]").attr("data-item_id");
                var błogo9 = $("#ekw_page_items").find("div[data-base_item_id=1608]").attr("data-item_id");
                var błogo10 = $("#ekw_page_items").find("div[data-base_item_id=1559]").attr("data-item_id");
                var błogo11 = $("#ekw_page_items").find("div[data-base_item_id=1795]").attr("data-item_id");
                var błogo12 = $("#ekw_page_items").find("div[data-base_item_id=1793]").attr("data-item_id");
                var błogo13 = $("#ekw_page_items").find("div[data-base_item_id=1753]").attr("data-item_id");
                var błogo14 = $("#ekw_page_items").find("div[data-base_item_id=1752]").attr("data-item_id");
                var błogo15 = $("#ekw_page_items").find("div[data-base_item_id=1751]").attr("data-item_id");
                var błogo16 = $("#ekw_page_items").find("div[data-base_item_id=1742]").attr("data-item_id");
                var błogo17 = $("#ekw_page_items").find("div[data-base_item_id=1747]").attr("data-item_id");
                var błogo18 = $("#ekw_page_items").find("div[data-base_item_id=1746]").attr("data-item_id");
                if (GAME.ekw_page != 10) {
                    GAME.ekw_page = 10;
                    GAME.socket.emit('ga', {
                        a: 12,
                        page: 10,
                        used: 1
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=100]").length != 1 || $("#char_buffs").find("[data-buff=100]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff1 && błogo1 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo1),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=53]").length != 1 || $("#char_buffs").find("[data-buff=53]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff2 && błogo2 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo2),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=55]").length != 1 || $("#char_buffs").find("[data-buff=55]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff3 && błogo3 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo3),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=96]").length != 1 || $("#char_buffs").find("[data-buff=96]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff4 && błogo4 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo4),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=94]").length != 1 || $("#char_buffs").find("[data-buff=94]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff5 && błogo5 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo5),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=92]").length != 1 || $("#char_buffs").find("[data-buff=92]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff6 && błogo6 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo6),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=90]").length != 1 || $("#char_buffs").find("[data-buff=90]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff7 && błogo7 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo7),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=74]").length != 1 || $("#char_buffs").find("[data-buff=74]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff8 && błogo8 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo8),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=52]").length != 1 || $("#char_buffs").find("[data-buff=52]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff9 && błogo9 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo9),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=50]").length != 1 || $("#char_buffs").find("[data-buff=50]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff10 && błogo10 && STATE.cfg.pvm.bless) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo10),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=95]").length != 1 || $("#char_buffs").find("[data-buff=95]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff11 && błogo11) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo11),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=93]").length != 1 || $("#char_buffs").find("[data-buff=93]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff12 && błogo12) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo12),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=82]").length != 1 || $("#char_buffs").find("[data-buff=82]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff13 && błogo13) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo13),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=81]").length != 1 || $("#char_buffs").find("[data-buff=81]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff14 && błogo14) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo14),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=80]").length != 1 || $("#char_buffs").find("[data-buff=80]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff15 && błogo15) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo15),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=71]").length != 1 || $("#char_buffs").find("[data-buff=71]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff16 && błogo16) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo16),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=76]").length != 1 || $("#char_buffs").find("[data-buff=76]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff17 && błogo17) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo17),
                        page: 10
                    });
                    return true;
                } else if (($("#char_buffs").find("[data-buff=75]").length != 1 || $("#char_buffs").find("[data-buff=75]").find(".timer").text() <= '00:00:04') && STATE.cfg.pvm.buff18 && błogo18) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo18),
                        page: 10
                    });
                    return true;
                }
                return false;
            };
            RESP.getSenzu = (type) => {
                const targetId = RESP.SENZU_IDS[type];
                return GAME.quick_opts.senzus.find(senzu => senzu.item_id === targetId);
            };
            RESP.useSenzu = async (type) => {
                if (!STATE.cfg.pvm.active) return;

                switch (type) {
                    case 'blue':
                        await RESP.useBlue();
                        break;
                    case 'green':
                        await RESP.useGreen();
                        break;
                    case 'purple':
                        await RESP.usePurple(Math.min(RESP.CONF_PURPLE_AMOUNT, purple.stack));
                        break;
                    case 'yellow':
                        await RESP.useYellow();
                        break;
                    case 'red':
                        await RESP.useRed();
                        break;
                    case 'magic':
                        await RESP.useMagic();
                        break;
                    default:
                        const blue = RESP.getSenzu('blue');
                        const green = RESP.getSenzu('green');
                        const red = RESP.getSenzu('red');

                        if (blue && blue.stack > 0) RESP.useBlue();
                        else if (green && green.stack > 0) RESP.useGreen();
                        else if (red && red.stack > 0) RESP.useRed();
                }
                return RESP.action()
            };
            RESP.useBlue = () => {
                const senzu = RESP.getSenzu('blue');
                if (!senzu) {
                    return;
                }
                const amount = Math.min(senzu.stack, Math.floor((GAME.getCharMaxPr() - GAME.char_data.pr) / 100))
                if (GAME.debug) console.log('Max PA: %s, Current PA: %s, Using: %s Blue senzu.', GAME.getCharMaxPr(), GAME.char_data.pr, amount);
                GAME.socket.emit('ga', {
                    a: 12,
                    type: 14,
                    iid: senzu.id,
                    page: GAME.ekw_page,
                    am: amount
                });
            };
            RESP.useGreen = () => {
                const senzu = RESP.getSenzu('green');
                if (!senzu) {
                    return;
                }
                const amount = Math.min(senzu.stack, Math.floor((GAME.getCharMaxPr() - GAME.char_data.pr) / 2000))
                GAME.socket.emit('ga', {
                    a: 12,
                    type: 14,
                    iid: senzu.id,
                    page: GAME.ekw_page,
                    am: amount
                });
            };
            RESP.usePurple = (amount = RESP.CONF_PURPLE_AMOUNT) => {
                const purple = RESP.getSenzu('purple');
                if (!purple) {
                    return;
                }
                GAME.socket.emit('ga', {
                    a: 12,
                    type: 14,
                    iid: purple.id,
                    page: GAME.ekw_page,
                    am: amount
                });
            };
            RESP.useYellow = () => {
                const senzu = RESP.getSenzu('yellow');
                if (!senzu) {
                    return;
                }
                const maxPA = GAME.getCharMaxPr()
                const amount = Math.min(senzu.stack, Math.floor((maxPA - GAME.char_data.pr) / (maxPA * 0.15 + 10000)))
                GAME.socket.emit('ga', {
                    a: 12,
                    type: 14,
                    iid: senzu.id,
                    page: GAME.ekw_page,
                    am: amount
                });
            };
            RESP.useRed = () => {
                const senzu = RESP.getSenzu('red');
                if (!senzu || GAME.char_data.pr > GAME.getCharMaxPr() * 0.3) {
                    return;
                }
                GAME.socket.emit('ga', {
                    a: 12,
                    type: 19,
                    iid: senzu.id,
                });
            };
            RESP.useMagic = async () => {
                while (GAME.char_data.pr < GAME.getCharMaxPr()) {
                    const magic = RESP.getSenzu('magic');
                    if (!magic) {
                        return;
                    }
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 19,
                        iid: magic.id,
                    });
                    await delay(600)
                };
            };
            RESP.multiFightResponse = async function(res) {
               await delay(RESP.delay)
               let fmId = GAME.field_mob_id
               if (await RESP.IdMobsExist(0) || await RESP.IdMobsExist(fmId - 1)) {
                   await RESP.qmattacko()
                   await delay(90)
               }
               if (fmId == GAME.field_mobs.length) {
                   await RESP.spawn()
                   fmId = 0
               }
               return RESP.action(fmId)
            }
            RESP.HandleSockets = function(res) {
                if (!STATE.cfg.pvm.active) return;
                // not enough pa to attack or spawn response
                if (res.e == 8 && (res.a == 7 || res.a == 444)) {
                    STATE.cfg.pvm.active = false
                    setTimeout(function() {
                        STATE.cfg.pvm.active = true
                        RESP.useSenzu(STATE.cfg.pvm.senzu);            
                    }, 1700);
                    return;
                }
                // multifight response
                if (res.e == 0 && res.a == 7 && res.mm == 1) {
                    RESP.multiFightResponse()
                }

            }
            GAME.socket.on('gr', function(msg) {
                RESP.HandleSockets(msg);
            });
/*
=========================================================================
=========================== LPVM =========================================
=========================================================================
*/
            var LPVM = {
                Matrix: [],
                Path: [],
                pvm_killed: 0,
                Killed: false,
                wait: 50,
                limit2: 60,
                avoidFields: [ 7000, 7001, 7002, 7003 ]
            };
            LPVM.UpdateKilledCounter = function(num) {
                $("#lpvm_Panel .pvm_killed b").text(num);
            };
            LPVM.Start = function() {
                LPVM.LoadPVM();
            };
            LPVM.CreateMatrix = function() {
                LPVM.Matrix = [];
                const Map = GAME.mapcell;
                for (var i = 0; i < parseInt(GAME.map.max_y); i++) {
                    LPVM.Matrix[i] = [];
                    for (var j = 0; j < parseInt(GAME.map.max_x); j++) {
                        let field = Map[parseInt(j + 1) + '_' + parseInt(i + 1)]
                        if (field.m == 0 || LPVM.avoidFields.includes(field.f)) {
                            LPVM.Matrix[i][j] = 0
                        } else {
                            LPVM.Matrix[i][j] = 1;
                        }
                    }
                }
            };
            LPVM.LoadPVM = function() {
                GAME.socket.emit('ga', {
                    a: 32,
                    type: 0
                });
            };
            LPVM.KillWanted = function() {
                if (document.getElementById("special_list_con").childElementCount) {
                    LPVM.Killed = true;
                    GAME.socket.emit('ga', {
                        a: 32,
                        type: 1,
                        wanted_id: STATE.cfg.lpvm.born,
                        quick: 1
                    });
                }
            };
            LPVM.Collect = function() {
                GAME.socket.emit('ga', {
                    a: 32,
                    type: 2,
                    wanted: STATE.cfg.lpvm.born
                });
                LPVM.pvm_killed++;
                LPVM.UpdateKilledCounter(LPVM.pvm_killed);
            };
            LPVM.Teleport = function() {
                var loc = parseInt($("#wanted_list .green.option").eq(STATE.cfg.lpvm.born).attr("data-loc"));
                if ((LPVM.pvm_killed >= parseInt(LPVM.limit2)) && STATE.cfg.lpvm.limit) {
                    STATE.cfg.lpvm.active = false
                    STATE.save();
                    STATE.syncUI();
                } else if (GAME.char_data != loc) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 18,
                        loc: loc
                    });
                    setTimeout(3000);
                } else {
                    LPVM.Go();
                }
            };
            LPVM.Go = function() {
                LPVM.CreateMatrix();
                LPVM.Finder.setGrid(LPVM.Matrix);
                PathID = LPVM.Finder.findPath(GAME.char_data.x - 1, GAME.char_data.y - 1, parseInt(GAME.map_wanteds.x) - 1, parseInt(GAME.map_wanteds.y) - 1, function(path) {
                    if (path === null) {} else {
                        if (path[0].x == GAME.char_data.x - 1 && path[0].y == GAME.char_data.y - 1) {
                            path.shift();
                        }
                        LPVM.Path = path;
                        setTimeout(function() {
                            LPVM.Move();
                        }, LPVM.wait);
                    }
                });
                LPVM.Finder.calculate();
            };
            LPVM.Move = function() {
                if (STATE.cfg.lpvm.active) {
                    if (LPVM.Path[0].x > GAME.char_data.x - 1 && LPVM.Path[0].y == GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 7,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x < GAME.char_data.x - 1 && LPVM.Path[0].y == GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 8,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x == GAME.char_data.x - 1 && LPVM.Path[0].y > GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 1,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x == GAME.char_data.x - 1 && LPVM.Path[0].y < GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 2,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x > GAME.char_data.x - 1 && LPVM.Path[0].y > GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 3,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x < GAME.char_data.x - 1 && LPVM.Path[0].y < GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 6,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x > GAME.char_data.x - 1 && LPVM.Path[0].y < GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 5,
                            vo: GAME.map_options.vo
                        });
                    } else if (LPVM.Path[0].x < GAME.char_data.x - 1 && LPVM.Path[0].y > GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 4,
                            vo: GAME.map_options.vo
                        });
                    } else {
                        LPVM.Go();
                    }
                }
            };
            LPVM.Next = async function() {
                if (LPVM.Path.length - 1 > 0) {
                    await LPVM.Path.shift();
                    await delay(LPVM.wait);
                    return LPVM.Move();
                }
                await delay(150);
                return LPVM.KillWanted();
            };
            LPVM.HandleSockets = function(res) {
                if (STATE.cfg.lpvm.active && res.a === 4 && res.char_id === GAME.char_id) {
                    LPVM.Next();
                } else if (STATE.cfg.lpvm.active && res.a === 32 && res.e == 0) {
                    if ($('button[data-wanted="' + STATE.cfg.lpvm.born + '"]').html()) {
                        setTimeout(function() {
                            LPVM.Collect();
                        }, 150);
                    } else {
                        setTimeout(function() {
                            LPVM.Teleport();
                        }, 150);
                    }
                } else if (STATE.cfg.lpvm.active && LPVM.Killed && res.a === 602 && !res.res.wanted) {
                    LPVM.Killed = false;
                    setTimeout(function() {
                        LPVM.Collect();
                    }, 150);
                } else if (STATE.cfg.lpvm.active && res.a === 32 && res.e == 2) {
                    setTimeout(function() {
                        LPVM.Teleport();
                    }, 150);
                } else if (STATE.cfg.lpvm.active && res.a === 12) {
                    if ("show_map" in res) {
                        if (GAME.char_data.x == GAME.map_wanteds.x && GAME.char_data.y == GAME.map_wanteds.y) {
                            setTimeout(function() {
                                LPVM.KillWanted();
                            }, 150);
                        } else {
                            setTimeout(function() {
                                LPVM.Go();
                            }, 150);
                        }
                    } else {
                        setTimeout(() => {
                            GAME.socket.emit('ga', {
                                a: 32,
                                type: 0
                            });
                        }, 100);
                    }
                } else if (STATE.cfg.lpvm.active && res.a === undefined) {
                    setTimeout(() => {
                        LPVM.Go();
                    }, 500);
                }
            };
            GAME.socket.on('gr', function(msg) {
                LPVM.HandleSockets(msg);
            });
            LPVM.LoadES = function() {
                esjs = document.createElement('script');
                esjs.src = 'https://cdn.jsdelivr.net/npm/easystarjs@0.4.3/bin/easystar-0.4.3.min.js';
                esjs.onload = () => {
                    LPVM.Finder = new EasyStar.js();
                    LPVM.Finder.enableDiagonals();
                    LPVM.Finder.setAcceptableTiles([1]);
                    $("#BOT_control").show();
                };
                document.head.append(esjs);
            }();
            var RES = {
                last_loc: 0,
                mapcell: false,
                matrix: [],
                steps: [],
                steps_clone: [],
                path: [],
                processing: false,
                mines: [],
                last_mine: 0,
                speed: 100,
                mined_id: [],
                refresh_mines: true,
                first_mine: [],
                loc: GAME.char_data.loc
            };
            RES.emitOrder = function(data) {
                if (!this.processing) {
                    this.processing = true;
                    GAME.socket.emit('ga', data);
                }
            };
            RES.Start = function() {
                if (this.last_loc != GAME.char_data.loc) {
                    this.CreateMatrix();
                    this.last_loc = GAME.char_data.loc;
                }
                if (this.refresh_mines) {
                    this.getMinesPos();
                    this.refresh_mines = false;
                }
                this.steps_clone = this.steps.slice();
                if (this.steps_clone[0][0] == GAME.char_data.x && this.steps_clone[0][1] == GAME.char_data.y) {
                    this.steps_clone.shift();
                }
                this.finder.setGrid(this.matrix);
                setTimeout(function() {
                    RES.Action();
                }, 120);
            };
            RES.Action = function() {
                STATE.cfg.res.active = true
                if (!this.processing) {
                    this.Go();
                } else {
                    setTimeout(function() {
                        RES.Action();
                    }, 1200);
                }
            };
            RES.GetCooldown = function() {
                if (Object.entries(GAME.map_mines.mine_data).length > 0 && GAME.map_mines.coords[parseInt(GAME.char_data.x) + "_" + parseInt(GAME.char_data.y)][0][2] > 0) {
                    cd = GAME.map_mines.coords[parseInt(GAME.char_data.x) + "_" + parseInt(GAME.char_data.y)][0][2] - GAME.getTime();
                    cd += 5;
                    r = cd * 1000;
                    $(".bt_cool").html(GAME.showTimer(r / 1000));
                } else {
                    r = 1000;
                }
                return r;
            };
            RES.getMinesPos = function() {
                coords = Object.entries(GAME.map_mines.coords);
                var mines = [];
                for (i = 0; i < coords.length; i++) {
                    if (this.mined_id.includes(coords[i][1][0][1])) {
                        mines.push(coords[i]);
                    }
                }
                this.prepareMines(mines);
            };
            RES.prepareMines = function(mines) {
                this.steps = [];
                for (i = 0; i < mines.length; i++) {
                    pos = mines[i][0].split("_");
                    if (i == 0) {
                        RES.first_mine = [parseInt(pos[0]), parseInt(pos[1])];
                    }
                    this.steps.push([parseInt(pos[0]), parseInt(pos[1])]);
                    this.mines[pos[0] + "_" + pos[1]] = mines[i][1][0][0];
                    if (i == 0) {
                        this.last_mine = pos[0] + "_" + pos[1];
                    }
                }
                this.steps.push(RES.first_mine);
            };
            RES.listMines = function() {
                html = "";
                mdt = Object.entries(GAME.map_mines.mine_data);
                for (i = 0; i < mdt.length; i++) {
                    if (i == 0) {
                        RES.mined_id.push(mdt[i][1].id);
                        html += "<div style='margin-bottom:5px; border-bottom:solid gray 1px; padding:3px;'><input class='select_mine' type='checkbox' checked='true' value='" + mdt[i][1].id + "' " + ((mdt.length == 1) ? "disabled" : '') + "> " + mdt[i][1].name + "</div>";
                    } else {
                        html += "<div style='margin-bottom:5px; border-bottom:solid gray 1px; padding:3px;'><input class='select_mine' type='checkbox' value='" + mdt[i][1].id + "'> " + mdt[i][1].name + "</div>";
                    }
                }
                $("#res_Panel ul").html(html);
                if (mdt.length == 0) {
                    $("#res_Panel ul").html("Brak zasobów");
                }
            };
            RES.FindMapcell = function() {
                this.mapcell = Object.keys(GAME).find(z => GAME[z] && GAME[z]['1_1']);
                return this.mapcell;
            };
            RES.CreateMatrix = function() {
                for (var i = 0; i < parseInt(GAME.map.max_y); i++) {
                    this.matrix[i] = [];
                    for (var j = 0; j < parseInt(GAME.map.max_x); j++) {
                        if (GAME.mapcell[parseInt(j + 1) + '_' + parseInt(i + 1)].m == 1) {
                            this.matrix[i][j] = 1;
                        } else {
                            this.matrix[i][j] = 0
                        }
                    }
                }
            };
            RES.Mine = function() {
                GAME.socket.emit('ga', {
                    a: 22,
                    type: 8,
                    mid: RES.mines[parseInt(GAME.char_data.x) + "_" + parseInt(GAME.char_data.y)]
                });
            };
            RES.Go = function() {
                if (this.steps_clone.length > 0) {
                    this.finder.findPath(GAME.char_data.x - 1, GAME.char_data.y - 1, this.steps_clone[0][0] - 1, this.steps_clone[0][1] - 1, function(path) {
                        if (path === null) {} else {
                            RES.path = path;
                            if (RES.steps_clone.length > 0) {
                                RES.path.shift();
                                cur = [GAME.char_data.x, GAME.char_data.y];
                                setTimeout(() => {
                                    if (STATE.cfg.res.active && RES.mines[parseInt(GAME.char_data.x) + "_" + parseInt(GAME.char_data.y)] && $("button[data-mid='" + RES.mines[parseInt(GAME.char_data.x) + "_" + parseInt(GAME.char_data.y)] + "']").length == 1 && RES.steps.some(r => r.length == cur.length && r.every((value, index) => cur[index] == value))) {
                                        setTimeout(function() {
                                            RES.Mine();
                                        }, RES.speed);
                                    } else if (STATE.cfg.res.active) {
                                        setTimeout(function() {
                                            RES.Move();
                                        }, RES.speed);
                                    }
                                }, 1200);
                            }
                        }
                    });
                    this.finder.calculate();
                } else if (STATE.cfg.res.active && (GAME.char_data.x + "_" + GAME.char_data.y) == this.last_mine) {
                    setTimeout(function() {
                        RES.Mine();
                    }, 1200);
                    this.cdt = setTimeout(function() {
                        if (STATE.cfg.res.active) {
                            GAME.loadMapJson(function() {
                                GAME.socket.emit('ga', {
                                    a: 3,
                                    vo: GAME.map_options.vo
                                }, 1);
                            });
                            setTimeout(function() {
                                RES.Start();
                            }, 2400);
                            $(".bt_cool").html("");
                        }
                    }, this.GetCooldown());
                }
            };
            RES.Move = function() {
                if (STATE.cfg.res.active) {
                    if (this.path[0].x > GAME.char_data.x - 1 && this.path[0].y == GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 7,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x < GAME.char_data.x - 1 && this.path[0].y == GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 8,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x == GAME.char_data.x - 1 && this.path[0].y > GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 1,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x == GAME.char_data.x - 1 && this.path[0].y < GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 2,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x > GAME.char_data.x - 1 && this.path[0].y > GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 3,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x < GAME.char_data.x - 1 && this.path[0].y < GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 6,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x > GAME.char_data.x - 1 && this.path[0].y < GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 5,
                            vo: GAME.map_options.vo
                        });
                    } else if (this.path[0].x < GAME.char_data.x - 1 && this.path[0].y > GAME.char_data.y - 1) {
                        GAME.socket.emit('ga', {
                            a: 4,
                            dir: 4,
                            vo: GAME.map_options.vo
                        });
                    } else {
                        this.Go();
                    }
                }
            };
            RES.Next = function() {
                if (this.path.length - 1 > 0) {
                    this.path.shift();
                    setTimeout(function() {
                        RES.Move();
                    }, this.speed);
                } else {
                    if (this.steps_clone.length > 0) {
                        this.steps_clone.shift();
                        this.Go();
                    }
                }
            };
            RES.HandleResponse = function(res) {
                if (res.a === 3 && !STATE.cfg.res.active && !STATE.cfg.pvp.active && !STATE.cfg.lpvm.active && !STATE.cfg.pvm.active && !STATE.cfg.code.active) {
                    this.listMines();
                    this.getMinesPos();
                }
                if (res.a === 3 && RES.loc != GAME.char_data.loc) {
                    STATE.cfg.res.active = false;
                    STATE.save();
                    STATE.syncUI();
                    $(".bt_cool").html("");
                    clearTimeout(RES.cdt);
                }
                this.processing = false;
                if (STATE.cfg.res.active && res.a === 4 && res.char_id === GAME.char_id) {
                    RES.Next();
                } else if (STATE.cfg.res.active && res.done && res.a === 22) {
                    $("button[data-option='start_mine']").remove();
                    RES.Go();
                }
            };
            GAME.socket.on('gr', function(res) {
                RES.HandleResponse(res);
            });
            RES.LoadES = function() {
                esjs = document.createElement('script');
                esjs.src = 'https://cdn.jsdelivr.net/npm/easystarjs@0.4.3/bin/easystar-0.4.3.min.js';
                esjs.onload = () => {
                    RES.finder = new EasyStar.js();
                    RES.finder.enableDiagonals();
                    RES.finder.setAcceptableTiles([1]);
                };
                document.head.append(esjs);
            }();
            setTimeout(() => {
                if (GAME.maploaded) {
                    RES.listMines();
                }
            }, 500);
            var CODE = {
                char: document.getElementById("char_list_con").children[0].attributes[2].value,
                whatNow: 0,
                licznik: 0,
                licznik2: 0,
                wait: 2000,
                checkSSJ: true,
            };
            CODE.start = () => {
                if (STATE.cfg.code.active) {
                    switch (CODE.whatNow) {
                        case 0:
                            CODE.whatNow++;
                            CODE.use_char();
                            break;
                        case 1:
                            CODE.whatNow++;
                            CODE.checkTR();
                            break;
                        case 2:
                            CODE.whatNow++;
                            CODE.tren();
                            break;
                        case 3:
                            CODE.whatNow++;
                            CODE.kodyy();
                            break;
                        case 4:
                            CODE.whatNow = 0;
                            CODE.out();
                            break;
                        default:
                    }
                }
            };
            CODE.get_char_acc = () => {
                var len = GAME.player_chars;
                var tabela = [];
                for (var i = 0; i < len; i++) {
                    tabela[i] = parseInt($("#char_list_con")[0].children[i].attributes[2].value);
                }
                return tabela;
            };
            CODE.get_char_zast = () => {
                var len = $("#zast_list_con li").length;
                var tabela = [];
                for (var i = 0; i < len; i++) {
                    tabela[i] = document.getElementById("zast_list_con").children[i].attributes[2].value;
                }
                return tabela;
            };
            CODE.use_char = () => {
                var length = CODE.get_char_acc().length;
                var length2 = CODE.get_char_zast().length;
                if (CODE.licznik < length && STATE.cfg.code.acc) {
                    GAME.socket.emit('ga', {
                        a: 2,
                        char_id: CODE.get_char_acc()[CODE.licznik]
                    });
                    CODE.licznik++;
                    window.setTimeout(CODE.start, CODE.wait);
                } else if (CODE.licznik2 < length2 && STATE.cfg.code.zast) {
                    GAME.socket.emit('ga', {
                        a: 2,
                        char_id: CODE.get_char_zast()[CODE.licznik2],
                        type: 1
                    });
                    CODE.licznik2++;
                    window.setTimeout(CODE.start, CODE.wait);
                } else {
                    CODE.licznik = 0;
                    CODE.licznik2 = 0;
                    window.setTimeout(CODE.start, CODE.wait);
                }
            };
            CODE.kodyy = () => {
                let błogo2 = $("#ekw_page_items").find("div[data-base_item_id=1751]").attr("data-item_id");
                if (GAME.ekw_page != 10 && !STATE.cfg.code.acc && !STATE.cfg.code.zast) {
                    GAME.ekw_page = 10;
                    GAME.socket.emit('ga', {
                        a: 12,
                        page: 10,
                        used: 1
                    });
                    window.setTimeout(CODE.kodyy, CODE.wait);
                } else if ($("#char_buffs").find("[data-buff=80]").length != 1 && GAME.trainupnotisend && błogo2 && STATE.cfg.code.b2 && !STATE.cfg.code.acc && !STATE.cfg.code.zast && STATE.cfg.code.active) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo2),
                        page: 10
                    });
                    window.setTimeout(CODE.kodyy, CODE.wait);
                } else if (GAME.trainupnotisend) {
                    setTimeout(() => {
                        GAME.socket.emit('ga', {
                            a: 8,
                            type: 5,
                            apud: 'vzaaa'
                        });
                    }, 1600);
                    window.setTimeout(CODE.start, CODE.wait);
                } else {
                    window.setTimeout(CODE.start, CODE.wait);
                }
            };
            CODE.out = () => {
                if (STATE.cfg.code.acc || STATE.cfg.code.zast) {
                    GAME.socket.emit('ga', {
                        a: 5
                    });
                    window.setTimeout(CODE.start, CODE.wait);
                } else {
                    window.setTimeout(CODE.start, CODE.wait);
                }
            };
            CODE.checkTR = () => {
                if (CODE.checkSSJ && GAME.quick_opts.ssj) {
                    if ($("#ssj_bar")[0].attributes[2].value == "display: none;") {
                        GAME.socket.emit('ga', {
                            a: 18,
                            type: 5,
                            tech_id: GAME.quick_opts.ssj[0]
                        });
                        window.setTimeout(CODE.start, CODE.wait);
                    } else if ($('#ssj_status').text() == "--:--:--") {
                        GAME.socket.emit('ga', {
                            a: 18,
                            type: 6
                        });
                        window.setTimeout(CODE.checkTR, CODE.wait);
                    } else window.setTimeout(CODE.start, CODE.wait);
                } else window.setTimeout(CODE.start, CODE.wait);
            };
            CODE.tren = () => {
                let błogo1 = $("#ekw_page_items").find("div[data-base_item_id=1629]").attr("data-item_id");
                if (GAME.is_training) {
                    window.setTimeout(CODE.start, CODE.wait);
                } else if (GAME.ekw_page != 10 && !STATE.cfg.code.acc && !STATE.cfg.code.zast) {
                    GAME.ekw_page = 10;
                    GAME.socket.emit('ga', {
                        a: 12,
                        page: 10,
                        used: 1
                    });
                    window.setTimeout(CODE.tren, CODE.wait);
                } else if ($("#char_buffs").find("[data-buff=54]").length != 1 && !GAME.is_training && błogo1 && STATE.cfg.code.b1 && !STATE.cfg.code.acc && !STATE.cfg.code.zast && STATE.cfg.code.active) {
                    GAME.socket.emit('ga', {
                        a: 12,
                        type: 14,
                        iid: parseInt(błogo1),
                        page: 10
                    });
                    window.setTimeout(CODE.tren, CODE.wait);
                } else {
                    GAME.socket.emit('ga', {
                        a: 8,
                        type: 2,
                        stat: STATE.cfg.code.whatToTrain,
                        duration: STATE.cfg.code.trainTime
                    });
                    window.setTimeout(CODE.start, CODE.wait);
                }
            };
            createPanel();
            setTimeout(() => {
                GAME.socket.emit('ga', {
                    a: 50,
                    type: 0,
                    empire: GAME.char_data.empire
                });
            }, 300);
            setTimeout(() => {
                GAME.emitOrder({
                    a: 39,
                    type: 0
                });
            }, 600);
            setTimeout(() => {
                GAME.emitOrder({
                    a: 39,
                    type: 23
                });
            }, 900);
            // recovery
            recovery = async () => {
                if (STATE.cfg.pvp.active && GAME.char_id) { 
                    await delay(2000);
                    PVP.run()
                }
            }
            recovery()
            setInterval(() => {
              if (STATE.cfg.pvm.active && !RESP.active) {
                console.log("PVM loop not working checking... " + RESP.checkFailedCount);
                if (RESP.checkFailedCount < 2) return RESP.checkFailedCount++
                RESP.action()
              } else {
                RESP.checkFailedCount = 0;
              }
              RESP.active = false;
            }, 5000);
    }, 50);
}
