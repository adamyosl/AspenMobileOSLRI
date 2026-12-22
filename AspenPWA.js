$(document).ready(function() {
	
	//0. Declare useful things
		
	const loggedIn = document.querySelector('body.loggedIn');
	
	//modules
	const mod_account = document.querySelector('body.module_MyAccount');
	const mod_search = document.querySelector('body.module_Search');
	const mod_custom = document.querySelector('body.module_WebBuilder');
	
	//pages
	const page_libCard = document.querySelector('body.action_LibraryCard');
	const page_home = document.querySelector('body.action_Home');
	const page_checkouts = document.querySelector('body.action_CheckedOut');
	const page_holds = document.querySelector('body.action_Holds');
	const page_fines = document.querySelector('body.action_Fines');
	const page_preferences = document.querySelector('body.action_MyPreferences');
	const page_hours = document.querySelector('#WebBuilder-PortalPage-5');
	const page_results = document.querySelector('body.action_Results');
	
	//declaring & loading stats for account page
	let checkouts = 0;
	let overdues = 0;
	let pickups = 0;
	let holds = 0;
	let fines = 0;
	let readinghistory = 0;
	let savings = 0;
	
	if (!mod_account && loggedIn) {

		const requests = [];

		if (Globals.hasILSConnection) {
			requests.push(
				fetch("/MyAccount/AJAX?method=getMenuDataIls")
					.then(response => response.json())
					.then(data => {
						fines = data.summary.totalFines;
						finesBadge = data.summary.finesBadge;
						readingHistory = data.summary.readingHistory;
						
						if (fines > 0) {
							document.querySelector("#finesCount").innerHTML = finesBadge;
						}
						
						if (readingHistory) {
							document.querySelector("#readinghistoryCount").textContent = `${readingHistory}`;
						}
						
						return data;
					})
			);
		}

		if (Globals.hasHooplaConnection) {
			requests.push(
				fetch("/MyAccount/AJAX?method=getMenuDataHoopla")
					.then(response => response.json())
			);
		}

		if (Globals.hasOverDriveConnection) {
			requests.push(
				fetch("/MyAccount/AJAX?method=getMenuDataOverDrive")
					.then(response => response.json())
			);
		}

		if (Globals.hasPalaceProjectConnection) {
			requests.push(
				fetch("/MyAccount/AJAX?method=getMenuDataPalaceProject")
					.then(response => response.json())
			);
		}

		Promise.all(requests).then(results => {
			let checkouts = 0;
			let holds = 0;
			let pickups = 0;
			let overdues = 0;

			results.forEach(data => {
				if (!data.success) {
					return;
				}

				const summary = data.summary;

				checkouts += parseInt(summary.numCheckedOut || 0);
				holds += parseInt(summary.numHolds || 0);
				pickups += parseInt(summary.numAvailableHolds || 0);
				overdues += parseInt(summary.numOverdue || 0);
			});

			document.querySelector("#checkoutCount").textContent = checkouts;
			document.querySelector("#overdueCount").textContent = overdues;
			document.querySelector("#holdCount").textContent = holds;
			document.querySelector("#pickupCount").textContent = pickups;
		});
		
		fetch("/MyAccount/AJAX?method=getListData")
			.then(response => response.json())
			.then(data => {
				const temp = document.createElement("div");
				temp.innerHTML = data.lists;

				const listCount = temp.querySelectorAll("div").length;

				document.querySelector("#listCount").textContent = `${listCount}`;
			});

		fetch("/MyAccount/AJAX?method=getReadingHistory")
			.then(response => response.json())
			.then(data => {
				const savingsMessage = data.costSavingsMessage;
				const matchSavings = savingsMessage.match(/([\d,]+\.\d{2})/);

				if (matchSavings) {
					const savings = Number(matchSavings[1].replace(/,/g, ""));
					const savingsRound = Math.round(savings);

					document.querySelector("#librarySavingscount").textContent = `$${savingsRound}`;
				}			
			});
			
	}

	if (mod_account && loggedIn) {
		fetch("/MyAccount/AJAX?method=getMenuDataIls")
			.then(response => response.json())
			.then(data => {
				fines = data.summary.totalFines;
				finesBadge = data.summary.finesBadge;
				
				if (fines > 0) {
					document.querySelector("aside #finesCount").innerHTML = finesBadge;
				}
				
			});

		fetch("/MyAccount/AJAX?method=getListData")
			.then(response => response.json())
			.then(data => {
				const temp = document.createElement("div");
				temp.innerHTML = data.lists;

				const listCount = temp.querySelectorAll("div").length;

				document.querySelector("#listCount").textContent = `${listCount}`;
			});

		fetch("/MyAccount/AJAX?method=getReadingHistory")
			.then(response => response.json())
			.then(data => {
				const savingsMessage = data.costSavingsMessage;
				const matchSavings = savingsMessage.match(/([\d,]+\.\d{2})/);

				if (matchSavings) {
					const savings = Number(matchSavings[1].replace(/,/g, ""));
					const savingsRound = Math.round(savings);

					document.querySelector("#librarySavingscount").textContent = `$${savingsRound}`;
				}			
			});

	}
	
	// 1. Define the mobile navigation menu HTML structure
    var mobileNavHtml = `
        <nav id="mobile-accessibility-nav" aria-label="Mobile Navigation">
            <a href="/" id="homeNavItem" class="mobile-nav-item">
                <i class="fas fa-home"></i>
                <span>Home</span>
            </a>
            <a href="/MyAccount/LibraryCard" id="cardNavItem" class="mobile-nav-item">
                <i class="fas fa-id-card"></i>
                <span>Card</span>
            </a>
            <a href="/MyAccount/Home" id="accountNavItem" class="mobile-nav-item">
                <i class="fas fa-user"></i>
                <span>Account</span>
            </a>
            <a href="#" id="moreNavItem" class="mobile-nav-item">
                <i class="fas fa-ellipsis"></i>
                <span>More</span>
            </a>
        </nav>
    `;

    // 2. Define CSS
    var platformCustomStyles = `
        <style id="mobile-platform-custom-styles">
            /* Locked Floating Menu Styling */
            #mobile-accessibility-nav {
				position: fixed !important;
                bottom: 0 !important;
                left: 0 !important;
                width: 100% !important;
                height: max(6vh, 50px) !important;
                background-color: #ffffff !important;
                border-top: 1px solid #dee2e6 !important;
                display: flex !important;
                justify-content: space-around !important;
                align-items: center !important;
                z-index: 999999 !important; 
                box-shadow: 0 -2px 10px rgba(0,0,0,0.08) !important;
                padding: 8px 0px;
                
                -webkit-transform: translate3d(0, 0, 0) !important;
                transform: translate3d(0, 0, 0) !important;
                -webkit-backface-visibility: hidden !important;
                backface-visibility: hidden !important;
            }

            .mobile-nav-item {
                text-align: center !important;
                text-decoration: none !important;
                font-size: 1.5rem !important;
                color: #333333 !important;
                flex: 1 !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
				/*border-right: 1px solid #e5e7eb;*/
            }

            .mobile-nav-item i {
                font-size: 2.18vh !important;
                margin-bottom: 1px !important;
                margin-top: 5px;
            }

            .mobile-nav-item span {
                font-size: clamp(1.5vh, 1.5rem, 44px) !important;
                display: block !important;
            }
			
			.mobile-nav-item:active,
			.mobile-nav-item.active
			{
				background-color: #5169fd;
				color: white !important;
				border-radius: 10px;
				outline: none !important;
			}

			.mobile-nav-item#homeNavItem:focus,
			.mobile-nav-item#cardNavItem:focus {
				background-color: #5169fd !important;
				color: white !important;
				border-radius: 10px !important;
				outline: none !important;
			}

			.mobile-nav-item:focus {
				outline: none !important;
			}

			/*.mobile-nav-item:focus-visible {
				outline: 3px solid #3498db !important;
			}*/
			
			input:focus,
			textarea:focus {
				outline: 2px solid #317AF !important;
				outline-offset: -3px;
			}
            
            /* Mobile Layout Rules (Screens smaller than 1199px wide) */
            @media (max-width: 1199px) {
				
                #page-container {
                    padding-bottom: 70px !important;
                }
                /* Collapses hidden search columns and extra header options on mobile */
                .mobile-hidden-element {
                    display: none !important;
                }
				#horizontal-menu-bar-container {
                    display: none;
                }

				#horizontal-search-button-container { 
					display: none;
				}
				
				.module_MyAccount #side-bar {
					display: none !important;
				}

				.input-group {
                    height: clamp(44px, 5vw, 60px);
                }

				.input-group .form-control,
				.input-group .input-group-addon {
					height: 100% !important;
					font-size: clamp(1rem, 2vw, 1.4rem)!important;
				}

				.input-group .input-group-addon {
					padding: 0 1rem !important;
				}

				.input-group-addon .fa-search {
					font-size: 1.8rem !important;
				}

				#lookfor {
					height: 100% !important;
					font-size: 2rem !important;
				}

                #lookfor::placeholder {
                    color: #888;
                    font-size: 2rem !important;
                    font-style: italic;
                }

				.input-group .form-control {
					height: 100% !important;
				}
				
				#page-header {
					display: none;
				}
				
				#browse-sub-category-menu {
					display: none !important;
				}
				
				.selected-browse-label-search {
					display: none;
				}
				
				#holdsFiltersBar {
					display: none !important;
				}
				
				.breadcrumbs {
					display: none;
				}
				
				#page-footer {
					display: none;
				}
				
                .browse-category-feed-item {
                    margin-bottom: 1em;
					visibility: hidden;
                }
				
				.browse-category-group-heading h2 {
					font-size: 26px;
					font-weight: 800;
				}
				
				.browse-category.selected {
					border-radius: 10px !important;
					border-width: 1px !important;
				}
				
				.browse-thumbnail img {
					border-radius: 2%;
				}

                .browse-category {
					height: 50% !important;
                }
				
			   .browse-dismiss {
					margin-left: auto !important;
					border-radius: 10%;
					font-size: 12px;
					padding: 4px 8px;
				}

                /*.jcarousel-control-prev, .jcarousel-control-next {
                    display: none !important;
                }
                          
                .jcarousel {
                    width: 50% !important;
                    margin-left: auto;
                    margin-right: auto;
                    left: 0%;
                    overflow: visible !important;
                }

                .jcarousel-wrapper {
                    overflow: hidden !important;
					margin-bottom: 0px !important;
               }*/            

                #categoryValues {
                    gap: .5rem;
                } 

               .categoryValue img {
                    width: 80%;
                    height: 80%;
                    margin: 0 auto !important;
                    display: block;
                }

                .formatCategoryLabel {
                    text-align: center;
					font-size: 1.25rem;
                }

               /* #availabilityControlContainer {
                       display: none;
                }    */          

               .swiper-navigation-container, [role="tablist"], h2 .fa-search {
                     display: none !important;
               }
				
				body {
					overflow-x: hidden;
				}
				
				.ui-autocomplete {
					left: 0 !important;
					right: 0;
					overflow-x: hidden;
					width: auto!important;
					/*border-color: black;*/
				}

				.ui-autocomplete li,
				.ui-autocomplete li a {
					white-space: normal !important;
					overflow-wrap: break-word;
					word-break: break-word;
					margin-top: 10px;
					margin-bottom: 25px;
					font-size: 1.75rem;
					line-height: 24px;
				}
				
				.ui-autocomplete li + li {
					border-top: 1px solid #ddd;
					padding-top: 10px;
				}
				
				aside {
					position: fixed;
					top: 0;
					left: 0;
					right: 0;
					width: 100vw;
					height: 94vh;
					transform: translateX(-100%);
					transition: transform 0.25s ease;
					background: white;
					z-index: 9999;
					box-sizing: border-box;
				}
				
				aside#moreDrawer{
					transform: translateX(100%);
				}
				
				aside#moreDrawer.open{
					transform: translateX(0);
				}
				
				aside *,
				aside *::before,
				aside *::after {
					box-sizing: border-box;
				}		

				aside .aside-page {
					position: absolute;
					inset: 0;
					width: 100%;
					background: white;
					
					transform: translateX(-100%);
					transition: transform .3s ease;
				}
				
				aside .aside-page.active {
					transform: translateX(0);
				}
				
				aside.open {
					transform: translateX(0);
				}
				
				
				aside header {
					position: relative;
					display: flex;
					flex-direction: row;
					justify-content: center;
					align-items: center;
					color: white;
					
					width: 100%;
					height: 8vh;
					/*padding: 0 16px;*/
					background: #5169fd;
				}

				aside header h2 {
					margin: 0;
					
				}	
				
				aside .close-drawer {
					display: flex;
					align-items: center;
					justify-content: center;

					width: 31.4px;
					height: 31.4px;
					padding: 0;
					border: 0;
					background-color: white;
					position: absolute;
					right: 16px;
					
					border-radius: 50%;

					font-size: 15px;
					line-height: 1;
				}		
				
				aside nav {
					flex: 1;
					display: flex;
					flex-direction: column;
					height: 86.5vh;
					overflow-y: auto;
				}
				
				aside nav #logoutLink {
					margin-top: auto;
					margin-left: auto;
					margin-right: auto;
					margin-bottom: 16px;
					width: 80%;
					font-size: 2rem;
					color: white !important;
					background-color: #5169fd !important;
				}	

				aside ul {
					list-style: none;
					padding: 0;
					margin: 0;
				}

				aside li {
					border-bottom: 1px solid #ddd;
				}

				aside a, aside button{
					display: flex;
					position: relative;
					justify-content: center;
					align-items: center;
					padding-top: 16px;
					padding-right: 16px;
					padding-bottom: 16px;
					padding-left: 16px;
					text-decoration: none;
					color: black !important;
					font-size: 2rem;
					width: 100%;
					border: 0;
					background: none;
				}		
				
				aside .aside-icon {
				    position: absolute;
					left: 16px;
				}
				
				aside .fa-chevron-right {
					position: absolute;
					right: 24px;
				}
				
				aside #accountSummary-aside {
					display: flex;
					flex-direction: column;
					gap: 20px;
					margin-top: 20px;
					border-bottom: 1px solid #ddd;
					padding-bottom: 20px;
				}
				
				aside #accountSummary-aside a {
					display: block !important;
					padding: 0px;
				}
				
				aside .accountSummary-label {
					font-size: initial;
				}
				
				/*.accountSummary-unit {
					border: 1.25px solid #cccccc !important
				}
				
				.dashboardValue {
					font-weight: 400 !important;
				}*/
				
				.divider {
				  height: 1px;
				  background: #ddd;
				  margin: 0;
				}

				.submenu {
					display: none;
					padding-left: 20px;
				}

				.has-submenu.open .submenu {
					display: block;
				}
				
				.has-submenu .fa-chevron-right {
					transition: transform 0.2s ease;
				}

				.has-submenu.open .fa-chevron-right {
					transform: rotate(90deg);
				}

				body#WebBuilder-PortalPage-5 .form-group{
					color: white;
					background-color: #5169fd;
				}

				body#WebBuilder-PortalPage-5 label[for="selectLibraryHoursWB"] {
					font-size: 3rem;
					text-align: center;
					width: 100%
				}

				body#WebBuilder-PortalPage-5 #selectLibraryHoursWB {
					height: 4.5rem;
					font-size: 2rem;
					width: 95%;
					margin-left: 2.5vw;
					margin-bottom: 2.5vw;
				}

				body#WebBuilder-PortalPage-5 .locationInfoWB {
					margin-top: auto;
				}
				
				body.loggedOut #logoutLink {
					display: none;
				}
				
				body.action_LibraryCard .barcode {
					max-width: 100%;
				}
				
				body.action_LibraryCard #content-container, body.action_LibraryCard #main {
					display: flex;
					flex-direction: column;
					height: 90vh;
				}
				
				body.action_LibraryCard .barcodeSwiper {
					padding-bottom: 4vh;
				}
				
				body.action_LibraryCard .barcodeSwiper h1 {
					padding: 10px !important;
					margin: 10px !important;
				}
				
				body.action_LibraryCard .swiper-slide {
					border-radius: 2%;
				}
				
				body.action_LibraryCard .swiper-pagination {
					bottom: 0;
				}
				
				body.action_LibraryCard .swiper-pagination-bullet {
					width: 12px;
					height: 12px;
				}
				
				#settingsClose {
					left: 16px !important;
				}	

				body#MyAccount-LibraryCard #library-barcode div {
					font-size: 20px;
				}
								
				body#MyAccount-LibraryCard.loggedIn #page-menu-bar,
				body.action_MyPreferences #page-menu-bar,
				body.action_MyNotificationPreferences #page-menu-bar,
				body.action_OverDriveOptions #page-menu-bar,
				body.action_MessagingSettings #page-menu-bar,
				body.action_ResetPinPage #page-menu-bar,
				body.action_ContactInformation #page-menu-bar,
				body.action_LinkedAccounts #page-menu-bar
				{
					display: none;
				}	

				body.action_MyPreferences .btn-sm,
				body.action_MessagingSettings .btn-sm,
				body.action_OverDriveOptions .btn-sm,
				body.action_LinkedAccounts .btn-sm,
				body.action_ResetPinPage .btn-primary,
				body.action_ContactInformation .btn-primary {
					font-size: 2rem;
					width: 100%;
					padding: .6rem 1.2rem;
				}		

				body.action_MyPreferences,
				body.action_ResetPinPage,
				body.action_ContactInformation {
					font-size: 1.8rem;
				}

				body.action_ResetPinPage .form-control,
				body.action_ContactInformation .form-control {
					height: 4rem;
					font-size: 2rem;
				}
				
				body.action_MyPreferences .system-message-text {
					font-size: 1.4rem !important;
				}				
				
				body.action_MyPreferences .panel-title,
				body.action_MyPreferences h2
				{
					font-size: 2.2rem;
				}
				
				body.action_MessagingSettings {
					font-size: 1.6rem;
				}
				
				body.action_MessagingSettings .ils-message,
				body.action_MessagingSettings h1 {
					display: none;
				}

				.action_MessagingSettings h2
				{
					margin-bottom: 3rem;
				}
				
				.action_MessagingSettings table
				{
					margin-bottom: 5rem;
				}				

				.action_MessagingSettings input[type="checkbox"] {
					font-size:2rem
				}
				
				.facetTitle {
					font-size: 2rem;
				}
				
				.facetValue {
					text-indent: 0;
					font-size: 1.6rem;
				}

				.action_Results .result,
				.module_Search.action_Home .modal-dialog {
					font-size: 1.6rem !important;
					margin-top: 1em;
				}

				.action_Results .related-manifestation.grouped {
					background-color: #e5e4e233;
					margin-top: .25em;
				}	

				.action_Results .result-title,
				.action_Results .result-index {
					font-size: 2.4rem !important;
				}

				.action_Results .itemSummary,
				.module_Search.action_Home .modal-dialog .itemSummary {
					font-size: 1.4rem !important;
				}

				.module_Search.action_Home .modal-dialog .modal-title {
					font-size: 2.4rem;
				}

				.action_Results .btn-sm,
				.module_Search.action_Home .modal-dialog .related-manifestation.grouped .btn-sm {
					font-size: 1.8rem;
					border: 0;
				}

				.action_Results .btn-xs,
				.module_Search.action_Home .modal-dialog .related-manifestation.grouped .btn-xs {
					font-size: 1.4rem;
				}

				.action_Results .btn-tools {
					font-size: 1.6rem;
				}

				.action_Results .result-tools-horizontal {
					margin-top: 10px;
				}

				.action_Results .swiper-slide a {
					padding: 5px 0;
				}

				.action_Results .swiper-pagination {
					display: flex;
					position: static;
					width: 100%;
					gap: 4px;
					flex-wrap: wrap;
				}

				.action_Results .swiper-pagination-bullet {
					flex: 0 0 auto;
					width: auto;
					height: auto;
					margin: 0 !important;
					padding: 8px 12px;
					background: #eee;
					border-radius: 4px;
					opacity: 1;
					white-space: nowrap;
				}

				.action_Results .swiper-pagination-bullet:active {
					background: #5169fd;
					color: #fff;
					font-weight: 600;
					outline: none !important;
				}

				.action_Results .swiper-pagination-bullet:focus {
					outline: 1px transparent !important;
				}

				.action_Results .swiper-pagination-bullet-active {
					background: #5169fd;
					color: #fff;
					font-weight: 600;
				}

				.action_Results .result-label {
					margin-top: 3px;
				}

				.action_Results .whereIsIt {
					margin-bottom: 0;
					background-color: white !important;
					color: #5169fd !important;
					border-top-right-radius: 4px;
					border: 1px solid #d8d7d7;
					border-bottom: none;
				}

				#eRIapps .row {
					border-bottom: 1px solid black;
					margin-bottom: 1.5em;
				}
				
			}
            
            /* Completely hide the accessibility menu on Desktop screens */
            @media (min-width: 1199px) {
                #mobile-accessibility-nav {
                    display: none !important;
                }
            }
			
        </style>
    `;

    // 3. Clear out older console test footprints
    $('#mobile-accessibility-nav').remove();
    $('#mobile-platform-custom-styles').remove();

    // 4. Inject Nav Menu HTML and Mobile App CSS -- I found just placing css in additional css did not work
    $('body').prepend(mobileNavHtml);
    $('head').append(platformCustomStyles);

    // 5. Target Search Dropdowns parent columns and flag them for mobile hiding
    $('#searchIndex').closest('div.col-lg-2, div.col-xs-6').addClass('mobile-hidden-element');
    $('#searchSource').closest('div.col-lg-3, div.col-xs-6').addClass('mobile-hidden-element');

    // 6. Target the top menu section: Hide everything *except* the first link child (#browseLink)
    $('.menu-section-left').children().not(':first-child').addClass('mobile-hidden-element');
	
    // 7. Change search bar to mobile
    const searchinput = document.querySelector("#lookfor");

    searchinput.type = "search";
    searchinput.type = searchinput.setAttribute("enterkeyhint", "Go");
	searchinput.placeholder = "Search Ocean State Libraries"

    //9. Filter Button and Search Tools Rework
    if ($("#refineSearchButton").length) {
		const searchDiv = document.querySelector("#searchForm > div");
		const oldButton = document.querySelector(
			'button[onclick*="showSearchToolbar"]'
		);
		const newButtonContainer = `
			<div id="horizontal_filter_button_container" class="col-xs-12 col-sm-2 col-md-2" style="margin-top: 2.5px;">
				<div class="row">
					<div id="filterButtonContainer" class="col-tn-6 col-xs-6 visible-xs text-center">
						<a id="newFiltersButton" class="btn btn-default" style="width: 97%;" role="button" onclick="$('#side-bar').slideToggle('slow');return false;">
							<i class="fas fa-filter">
							</i>
							Filters
						</a>
					</div>	
					<div id="searchToolsContainer" class="col-tn-6 col-xs-6 col-sm-12 col-md-12 text-center">
						<button id="newsearchToolsButton" class="btn btn-default" type="button" style="width: 97%;">
							<i class="fas fa-toolbox">
							</i>
							Search Tools
						</button>
					</div>	
				</div>
			</div>
		`;

		searchDiv.insertAdjacentHTML("afterend", newButtonContainer);

		const newToolsButton = document.querySelector("#newsearchToolsButton");

		newToolsButton.setAttribute(
			"onclick",
			oldButton.getAttribute("onclick")
		);

		oldButton.parentElement.parentElement.remove();

	}

	//10.Extend Swiper Book Loading - search home page adjustments - based on accessibility mode on
	
	if (mod_search && page_home) {
	
		(function () {

			const attached = {};

			function checkSwipers() {

				const swipers = document.querySelectorAll('[class*="swiper-browse-category-"]');

				swipers.forEach(function (el) {

					const match = el.className.match(/swiper-browse-category-([^\s]+)/);

					if (!match) {
						return;
					}

					const textId = match[1];

					if (!el.swiper) {
						return;
					}

					if (attached[textId]) {
						return;
					}

					attached[textId] = true;

					const swiper = el.swiper;
					let page = 1;

					swiper.on('reachEnd', function () {

						if (swiper.loadingMore) {
							return;
						}

						swiper.loadingMore = true;
						page++;

						$.getJSON('/Browse/AJAX', {
							method: 'getMoreBrowseResults',
							textId: textId,
							pageToLoad: page,
							browseMode: 0
						})
						.done(function(data) {

							if (!data.success) {
								return;
							}

							const slides = Object.values(data.records);

							swiper.virtual.appendSlide(slides);
							swiper.update();

						})
						.always(function() {
							swiper.loadingMore = false;
						});

					});

				});
			}

			setInterval(checkSwipers, 1000);

		})();

		//11. More Swiper Controls
		const enableFreeMode = setInterval(function () {
			document.querySelectorAll('.swiper').forEach(function(el) {
				const swiper = el.swiper;

				if (!swiper) return;
				
				if (swiper._freeModeInitialized) return;
				swiper._freeModeInitialized = true;

				swiper.params.freeMode.enabled = true;
				swiper.params.slidesPerGroup = 1;
				swiper.params.slidesPerView = 2.5;
				swiper.params.resistance = false;
				swiper.params.watchOverflow = false;
				swiper.params.freeMode.momentumBounce = false;
				swiper.params.freeMode.momentumRatio = 1
				swiper.params.freeMode.momentumVelocityRatio = .5
				/*swiper.params.freeMode.momentum = false;*/
				swiper.navigation.disable();
				
				if (swiper.params.virtual) {
					swiper.params.virtual.addSlidesBefore = 50;
					swiper.params.virtual.addSlidesAfter = 50;
					swiper.virtual.update(true);
				}

				swiper.updateSlides();
				swiper.updateProgress();
				swiper.updateSlidesClasses();
				swiper.update();
			});
		}, 250);

		//12. Move hold box up on homepage item modals
		$("#modalDialog").on("shown.bs.modal", function () {
			const modal = this;
			const modalBody = modal.querySelector(".modal-body");

			const moveResults = () => {
				const results = modalBody.querySelector(".formatDisplayVertical");

				if (results) {
					modalBody.prepend(results);
					return true;
				}

				return false;
			};

			if (moveResults()) {
				return;
			}

			const observer = new MutationObserver(() => {
				if (moveResults()) {
					observer.disconnect();
				}
			});

			observer.observe(modalBody, {
				childList: true,
				subtree: true
			});
		});

	}

	//13. Navigation Menu -- Account and More Pages -- technically asides that are moved on top of the screen when activated
	const morenavbtn = document.querySelector("#moreNavItem");
	const accountnavbtn = document.querySelector("#accountNavItem");

	const moreAside = document.createElement("aside");
	moreAside.id = "moreDrawer";

	//more page html 
	moreAside.innerHTML = `
		<header>
			<h2>More</h2>
			<button type="button" id="moreClose" class="btn btn-default close-drawer" style="margin-left: auto !important;" aria-label="Close menu"><i class="fas fa-times" role="presentation"></i></button>
		</header>
		<nav aria-label="More navigation">
			<ul>
				<li>
					<a href="/hours">
					<i class="fas fa-location-dot fa-fw aside-icon"></i>
					<span> Locations & Hours</span>
					<i class="fas fa-chevron-right"></i>
					</a>
				</li>
				<li>
					<a href="/resdir">
					<i class="fas fa-hammer fa-fw aside-icon"></i>
					<span> Resource Directory</span>
					<i class="fas fa-chevron-right"></i>
					</a>
				</li>
				<li>
					<a href="/ezone/apps">
					<i class="fas fa-download fa-fw aside-icon"></i>
					<span> eZone Apps</span>
					<i class="fas fa-chevron-right"></i>
					</a>
				</li>				
				<li>
					<a href="/policies-osl">
					<i class="fas fa-file-contract fa-fw aside-icon"></i>
					<span> Policy</span>
					<i class="fas fa-chevron-right"></i>
					</a>
				</li>
				<li class="has-submenu">
					<button type="button" aria-expanded="false">
						<i class="fas fa-globe fa-fw aside-icon" role="presentation"></i> Languages 
						<i class="fas fa-chevron-right"></i>
					</button>
					<ul class="submenu">
						<li><a href="#" onclick="return AspenDiscovery.setLanguage('en')">English</a></li>
						<li><a href="#" onclick="return AspenDiscovery.setLanguage('es')">Español</a></li>
						<li><a href="#" onclick="return AspenDiscovery.setLanguage('pt')">Português</a></li>
						<li><a href="#" onclick="return AspenDiscovery.setLanguage('fr')">Français</a></li>
						<li><a href="#" onclick="return AspenDiscovery.setLanguage('zh')">中文</a></li>
						<li><a href="#" onclick="return AspenDiscovery.setLanguage('ht')">Kreyòl ayisyen</a></li>
					</ul>
				</li>
				<li>
					<a href="/contact">
					<i class="fas fa-envelope fa-fw aside-icon"></i>
					<span> Contact Us</span>
					<i class="fas fa-chevron-right"></i>
					</a>
				</li>
			</ul>
			<a href="/MyAccount/Logout" id="logoutLink" title="Sign Out" class="btn btn-default btn-sm btn-block">Sign Out</a>
		</nav>
	`;
	
	const accountAside = document.createElement("aside");
	accountAside.id = "accountDrawer";

	//account page html
	accountAside.innerHTML = `
		<section class="aside-page active" data-page="accountMain">
			<header>
				<h2>Account</h2>
				<button type="button" id="accountClose" class="btn btn-default close-drawer" style="margin-left: auto !important;" aria-label="Close menu"><i class="fas fa-times" role="presentation"></i></button>
			</header>
			<nav aria-label="Account navigation">
				<div id="accountSummary-aside">
					<div class="aside-row">
						<div class="col-tn-6 aside-col-left">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/CheckedOut">
										<div class="dashboardLabel accountSummary-label">
											Checkouts
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="checkoutCount" class="checkouts-placeholder">
												<i class="fas fa-ellipsis fa-fade" style="--fa-animation-duration: 2.5s; color: #9ca3af;"></i>
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
						<div class="col-tn-6 aside-col-right">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/CheckedOut">
										<div class="dashboardLabel accountSummary-label">
											Overdue
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="overdueCount" class="ils-overdue-placeholder">
												<i class="fas fa-ellipsis fa-fade" style="--fa-animation-duration: 2.5s; color: #9ca3af;"></i>
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
					</div>
					<div class="aside-row">
						<div class="col-tn-6 aside-col-left">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/Holds">
										<div class="dashboardLabel accountSummary-label">
											Holds
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="holdCount" class="holds-placeholder">
												<i class="fas fa-ellipsis fa-fade" style="--fa-animation-duration: 2.5s; color: #9ca3af;"></i>
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
						<div class="col-tn-6 aside-col-right">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/Holds">
										<div class="dashboardLabel accountSummary-label">
											Ready for Pickup
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="pickupCount" class="available-holds-placeholder">
												<i class="fas fa-ellipsis fa-fade" style="--fa-animation-duration: 2.5s; color: #9ca3af;"></i>
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
					</div>
					<div class="aside-row">
						<div class="col-tn-6 aside-col-left">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/ReadingHistory">
										<div class="dashboardLabel accountSummary-label">
											Reading History
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="readinghistoryCount" class="readingHistory-placeholder">
												<i class="fas fa-ellipsis fa-fade" style="--fa-animation-duration: 2.5s; color: #9ca3af;"></i>
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
						<div class="col-tn-6 aside-col-right">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/Lists">
										<div class="dashboardLabel accountSummary-label">
											Lists
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="listCount">
												0
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
					</div>
					<div class="aside-row">
						<div class="col-tn-6 aside-col-left">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/LibrarySavings">
										<div class="dashboardLabel accountSummary-label">
											Library Savings
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="librarySavingscount">
												<i class="fas fa-ellipsis fa-fade" style="--fa-animation-duration: 2.5s; color: #9ca3af;"></i>
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
						<div class="col-tn-6 aside-col-right">
							<div class="btn btn-block btn-default accountSummary-unit">
								<div>
									<a href="/MyAccount/Fines">
										<div class="dashboardLabel accountSummary-label">
											Fines
										</div>
										<div class="dashboardValue accountSummary-value">
											<span id="finesCount">
												$0
											</span>
										</div>
									</a>
								</div>
							</div>
						</div>
					</div>
				</div>
				<ul id="accountUl">
					<li class="accountSettings">
						<button data-open="accountSettings">
						<i class="fas fa-gear fa-fw aside-icon"></i>
						<span> Account Settings</span>
						<i class="fas fa-chevron-right"></i>
						</button>
					</li>
				</ul>
				<a href="/MyAccount/Logout" id="logoutLink" title="Sign Out" class="btn btn-default btn-sm btn-block">Sign Out</a>
			</nav>
		</section>
		<section class="aside-page" data-page="accountSettings">
			<header>
				<button type="button" id="settingsClose" class="btn btn-default close-drawer" data-back style="left:16px;" aria-label="Close settings"><i class="fas fa-chevron-left" role="presentation"></i></button>
				<h2>Settings</h2>
				<button type="button" id="accountClose2" class="btn btn-default close-drawer" style="margin-left: auto !important;" aria-label="Close menu"><i class="fas fa-times" role="presentation"></i></button>
			</header>
			<nav>
				<ul>
					<li class="has-submenu">
						<button type="button" aria-expanded="false">
							<i class="fas fa-bell fa-fw aside-icon" role="presentation"></i> Notifications 
							<i class="fas fa-chevron-right"></i>
						</button>
						<ul class="submenu">
							<li>						
								<a href="/MyAccount/MyNotificationPreferences"> This Device</a>
							</li>
							<li>
								<a href="/MyAccount/MessagingSettings"> Messaging</a>
							</li>
						</ul>
					</li>
					<li>
						<a href="/MyAccount/OverDriveOptions">
						<i class="fas fa-book-open-reader fa-fw aside-icon"></i>
						<span>Libby Options</span>
						<i class="fas fa-chevron-right"></i>
						</a>
					</li>
					<li>
						<a href="/MyAccount/LinkedAccounts">
						<i class="fas fa-link fa-fw aside-icon"></i>
						<span>Linked Accounts</span>
						<i class="fas fa-chevron-right"></i>
						</a>
					</li>
					<li>
						<a href="/MyAccount/ResetPinPage">
						<i class="fas fa-lock fa-fw aside-icon"></i>
						<span>Reset PIN</span>
						<i class="fas fa-chevron-right"></i>
						</a>
					</li>
					<li>
						<a href="/MyAccount/ContactInformation">
						<i class="fas fa-address-book fa-fw aside-icon"></i>
						<span>Contact Information</span>
						<i class="fas fa-chevron-right"></i>
						</a>
					</li>
					<li>
						<a href="/MyAccount/MyPreferences">
						<i class="fas fa-sliders fa-fw aside-icon"></i>
						<span>Preferences</span>
						<i class="fas fa-chevron-right"></i>
						</a>
					</li>
				</ul>
			</nav>
		</section>
	`;

	document.body.appendChild(moreAside);
	document.body.appendChild(accountAside);
	
	morenavbtn.addEventListener("click", (e) => {
		e.preventDefault();
		
		accountAside.classList.remove("open");
		moreAside.classList.toggle("open");
		updateNav(moreAside, morenavbtn);
		updateNav(accountAside, accountnavbtn);
	});

	const menuStack = ["accountMain"];
	
	if (loggedIn) {
		accountnavbtn.addEventListener("click", (e) => {
			e.preventDefault();
			
			moreAside.classList.remove("open");
			accountAside.classList.toggle("open");
			updateNav(moreAside, morenavbtn);
			updateNav(accountAside, accountnavbtn);
			
			if (menuStack.length > 1) {
				resetMenu();
			}
			
		});
	}

	//Account and More Pages -- close button and navigation
    const moreClose = document.querySelector('#moreClose');
	const accountClose = document.querySelector('#accountClose');
	const accountClose2 = document.querySelector('#accountClose2');
	
	moreClose.addEventListener("click", (e) => {
		moreAside.classList.remove("open");
		updateNav(moreAside, morenavbtn);
		updateNav(accountAside, accountnavbtn);
	});
	
	accountClose.addEventListener("click", (e) => {
		accountAside.classList.remove("open");
		updateNav(moreAside, morenavbtn);
		updateNav(accountAside, accountnavbtn);
	});
	
	accountClose2.addEventListener("click", (e) => {
		accountAside.classList.remove("open");
		updateNav(moreAside, morenavbtn);
		updateNav(accountAside, accountnavbtn);
	});
	
	const submenubtns = document.querySelectorAll(".has-submenu button");

	submenubtns.forEach(function (submenubtn) {
	  submenubtn.addEventListener("click", function () {
		const parent = submenubtn.closest(".has-submenu");
		parent.classList.toggle("open");

		submenubtn.setAttribute(
		  "aria-expanded",
		  parent.classList.contains("open")
		);
	  });
	});
	
	function openPage(pageName) {

		menuStack.push(pageName);

		const page = accountAside.querySelector(
			`[data-page="${pageName}"]`
		);
		
		page.classList.add("active");
	}
	
	function goBack() {

		if (menuStack.length <= 1)
			return;

		const currentPageName = menuStack.pop();

		const currentPage = accountAside.querySelector(`[data-page="${currentPageName}"]`);

		currentPage.classList.remove("active");
			
	}
	
	function resetMenu() {
		while (menuStack.length > 1) {
			goBack();
		}
	}
	
	accountAside.addEventListener("click", function (e) {

		const openButton = e.target.closest("[data-open]");

		if (openButton) {
			openPage(openButton.dataset.open);
			return;
		}

		if (e.target.closest("[data-back]")) {
			goBack();
		}

	});
	
	function updateNav(aside, button) {
		button.classList.toggle(
			"active",
			aside.classList.contains("open")
		);
	}

	//navigate away from account home page after sign in
	if (mod_account && page_home && loggedIn) {
		window.location.replace(window.location.origin);
	}
	
	//14 Slightly improved loading
	requestAnimationFrame(() => {
        document.querySelectorAll(".browse-category-feed-item").forEach(item => {
            item.style.visibility = "visible";
        });
	});
	
	//15 Improved Library Card page -- probably could look much better -- clunky reuse of swiper
	if (page_libCard) {
		
		const cards = document.querySelectorAll('[id="library-barcode"]');
		const container = document.querySelector("#main");
		const headings = document.querySelectorAll("#main h1");
		const target = headings[0];
		const target2 = headings[1];

		if (target2) {
			target2.remove();
		}

		const barcodeSwiper = document.createElement("div");
		barcodeSwiper.className = "swiper barcodeSwiper";
		barcodeSwiper.style.marginTop = "5vh";
		frozenAlert = container.querySelector(".alert.alert-danger");
		
		if (frozenAlert) {
			frozenAlert.style.marginTop = "auto"
		}

		const wrapper = document.createElement("div");
		wrapper.className = "swiper-wrapper";
		
		const pagination = document.createElement("div");
		pagination.className = "swiper-pagination";

		cards.forEach((card, i) => {
		  const slide = document.createElement("div");
		  slide.className = "swiper-slide";
		  slide.style.border = "1px solid #ddd";
		  card.classList.remove("col-xs-12");
		  
		  if (i > 0) { 
			const linkedCard = document.createElement("h1");
			linkedCard.textContent = "Linked Card";
			linkedCard.style.background = "#5169fd";
			linkedCard.style.color = "white";
			card.prepend(linkedCard);
		  } else if (i === 0) {
			const libraryCard = document.createElement("h1");
			libraryCard.textContent = "Library Card";
			libraryCard.style.background = "#5169fd";
			libraryCard.style.color = "white";
			card.prepend(libraryCard);
		  }
		  
		  slide.appendChild(card);
		  wrapper.appendChild(slide);
		});

		barcodeSwiper.appendChild(wrapper);
		barcodeSwiper.appendChild(pagination);
		

		target.after(barcodeSwiper);
		target.remove();

		new Swiper(".barcodeSwiper", {
		  slidesPerView: 1,
		  slidesPerGroup: 1,
		  spaceBetween: 15,
		  grabCursor: true,
		  
		  pagination: {
			el: ".swiper-pagination",
			clickable: true
		  }
		});
		
	}

	//16. Remove frozen account alert on certain pages -- very loud and/or unncessary in places -- forget why not doing this with css

	if (loggedIn && mod_account && !(page_checkouts || page_holds || page_libCard || page_fines || page_preferences)) {
		const alert = document.querySelector(".alert.alert-danger");
		
		if (alert) {
			alert.remove();
		}
	}

	//17. Hours and Location Page Customizations -- has very useful method for finding user's home library -- the rest is custom to OSL
	if (mod_custom && page_hours) {
		const dropdown = document.querySelector("body#WebBuilder-PortalPage-5 .form-group");
		const menuBar = document.querySelector("body#WebBuilder-PortalPage-5 #horizontal-search-box");
		let homeLibrary = null;

		dropdown.classList.add("row");
		menuBar.replaceWith(dropdown);

		//call for finding user's home library
		fetch("/AJAX/JSON?method=loginUser", {
			method: "POST",
		})
		.then(response => response.json())
		.then(data => {
			homeLibrary = data.result.homeLocationId;
			const select = document.querySelector('#selectLibraryHoursWB');

			//just chooses user's home library in dropdown
			if (homeLibrary) {
				select.value = homeLibrary;
				select.dispatchEvent(new Event("change"));
			}

		});



	}

	//18. Search Results Modifications

	//could be a setting later with different options
	localStorage.setItem("formatResults", "tabbed");
	const formatResultsPref = localStorage.getItem("formatResults");

	//clunky reuse of swiper to clean up search result interface
	if (mod_search && page_results && formatResultsPref === "tabbed") {

		const searchResults = document.querySelectorAll('.result')

		searchResults.forEach((result, i) => {

			const descriptionLink = result.querySelector("[id^='descriptionLink']");
			let descriptionContainer = null
			
			if (descriptionLink) { 
				descriptionContainer = descriptionLink.parentElement.parentElement;
			}
			
			const viewFormats = result.querySelector("[id^='formatToggle']");
			const hiddenManis = result.querySelectorAll("[class^='row related-manifestation grouped hiddenMani']");
			
			if (viewFormats) {
				hiddenManis.forEach((mani, i) => {
					mani.style.display = "block";
				});
				
				viewFormats.remove();
			}
			
			const description = result.querySelector("[id^='descriptionValue']");
			const resultContainer = result.querySelector("[id^='relatedManifestations']");
			const manifestations = result.querySelectorAll(".related-manifestation.grouped");
			const toolbar = result.querySelector(".result-tools-horizontal.btn-toolbar").parentElement;
			
			if (descriptionContainer) {
				resultContainer.before(descriptionContainer, description);
			} /*else {
				resultContainer.before(toolbar);
			}*/
				
			const formatSwiper = document.createElement("div");
			formatSwiper.className = "swiper formatSwiper";
			formatSwiper.style.maxWidth = "100%";
			formatSwiper.style.width = "100%";
			formatSwiper.style.overflow = "hidden";

			const wrapper = document.createElement("div");
			wrapper.className = "swiper-wrapper";
			
			const pagination = document.createElement("div");
			pagination.className = "swiper-pagination";
			
			const paginationLabel = document.createElement("div");
			paginationLabel.className = "result-label";
			paginationLabel.textContent = "Select Format";
			
			manifestations.forEach((manifest, i) => {
				const whereIsIt = result.querySelector(".itemSummary:not(.row) a");
				const holdButton = result.querySelector(".related-manifestation.grouped .btn-toolbar .btn-group");
				const slide = document.createElement("div");
				slide.className = "swiper-slide";
				slide.style.minWidth = "0%";
				slide.style.boxSizing = "border-box";
				manifest.style.width = "100%";
				
				slide.appendChild(manifest);
				wrapper.appendChild(slide);

				if (whereIsIt && holdButton) {
					whereIsIt.className = "btn btn-sm btn-action btn-wrap whereIsIt";
					holdButton.prepend(whereIsIt);
				}
				
			});
			
			formatSwiper.appendChild(wrapper);	
			
			resultContainer.prepend(formatSwiper);
			resultContainer.prepend(pagination);

			new Swiper(formatSwiper, {
				slidesPerView: 1,
				slidesPerGroup: 1,
				spaceBetween: 10,
				grabCursor: true,
				
				pagination: {
					el: pagination,
					clickable: true,
					
					renderBullet: function (index, className) {
						const slides = formatSwiper.querySelectorAll('.swiper-slide');
						const label = slides[index].querySelector('.manifestation-format a').textContent;
						if (slides.length > 1) {
							pagination.before(paginationLabel);
						}
						return `<span class="${className}">${label}</span>`;
					},		
				}
				
			});
			
		});
	}

});