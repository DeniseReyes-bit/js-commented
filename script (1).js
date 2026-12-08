// ============================================================================
// CVSU MARKET - script.js (COMMENTED VERSION)
// One script shared by EVERY page. Each block first checks that the element it
// needs exists on the current page, so code for other pages is simply skipped.
// Data lives in the browser's localStorage (no server, no database).
// ============================================================================

// ---------- SWITCH LOGIN / REGISTER ----------
function switchForm(formId) {                                   // function called by the "Login"/"Register" links on index.html; formId = which box to show
    const loginForm = document.getElementById("logBox");        // finds the LOGIN box <div id="logBox">
    const registerForm = document.getElementById("authBox");    // finds the REGISTER box <div id="authBox">
    if (!loginForm || !registerForm) return;                    // stop quietly if this page doesn't have both boxes

    if (formId === "authBox") {                                 // the caller asked to show the register box
        loginForm.classList.remove("active");                   // remove "active" so CSS hides the login box (.auth-box is display:none)
        registerForm.classList.add("active");                   // add "active" so CSS shows the register box (.auth-box.active is display:block)
    } else {                                                    // anything else means: show the login box
        registerForm.classList.remove("active");                // hide the register box
        loginForm.classList.add("active");                      // show the login box
    }                                                           // end of if/else
}                                                               // end of switchForm

// ---------- REGISTER ----------
const authForm = document.getElementById("authForm");           // finds the register <form id="authForm"> (exists only on index.html)
if (authForm) {                                                 // run the register code only when that form exists
    authForm.addEventListener("submit", function (event) {      // run this function when the form is submitted
        event.preventDefault();                                 // stop the browser from reloading the page

        const name  = document.getElementById("userName").value.trim();               // full name typed in, extra spaces removed
        const email = document.getElementById("userEmail").value.trim().toLowerCase(); // email, trimmed and lowercased so A@x.com = a@x.com
        const role  = document.getElementById("userRole").value;                      // selected role: "Buyer" or "Vendor"
        const pass  = document.getElementById("userPass").value;                      // password exactly as typed

        const users = JSON.parse(localStorage.getItem("cvsuUsers") || "[]");          // load saved accounts (text -> array); empty array if none yet

        if (users.some(u => u.email === email)) {               // is there already an account with this email?
            alert("That email is already registered. Please log in.");   // tell the user
            switchForm("logBox");                               // show the login form instead
            return;                                             // stop here, do not create a duplicate account
        }                                                       // end of duplicate check

        users.push({ name, email, role, pass });                // add the new account (shorthand for name: name, email: email, ...)
        localStorage.setItem("cvsuUsers", JSON.stringify(users)); // save the updated list back as text

        localStorage.setItem("cvsuUser", name);                 // start the session: remember who is logged in
        localStorage.setItem("cvsuRole", role);                 // ...and what role they have

        alert("Welcome to CVSU MARKET, " + name + "!");         // greeting message
        window.location.href = role.includes("Vendor") ? "owner.html" : "home.html";   // Vendors go to the dashboard, everyone else to the home page
    });                                                         // end of submit listener
}                                                               // end of register block

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");        // finds the login <form id="loginForm"> (only on index.html)
if (loginForm) {                                                // run only when that form exists
    loginForm.addEventListener("submit", function (event) {     // run when the login form is submitted
        event.preventDefault();                                 // stop the page reload

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();  // typed email, cleaned the same way as at registration
        const pass  = document.getElementById("loginPass").value;                        // typed password

        const users = JSON.parse(localStorage.getItem("cvsuUsers") || "[]");             // load all saved accounts
        const user  = users.find(u => u.email === email && u.pass === pass);             // find the account where BOTH email and password match

        if (!user) {                                            // nothing matched
            alert("Incorrect email or password. Please try again, or register first.");  // show an error
            return;                                             // stay on the page, do not log in
        }                                                       // end of failed-login check

        localStorage.setItem("cvsuUser", user.name);            // start the session with the saved name
        localStorage.setItem("cvsuRole", user.role);            // ...and the saved role

        alert("Welcome back, " + user.name + "!");              // greeting message
        window.location.href = user.role.includes("Vendor") ? "owner.html" : "home.html";  // same redirect rule as registration
    });                                                         // end of submit listener
}                                                               // end of login block

// ---------- WELCOME BANNER ----------
const welcomeBanner = document.getElementById("welcomeUser");   // the heading <h2 id="welcomeUser"> (exists on home.html and owner.html)
if (welcomeBanner) {                                            // run only on pages that have it
    const savedUser = localStorage.getItem("cvsuUser");         // name of the logged-in user (null if nobody is logged in)
    const savedRole = localStorage.getItem("cvsuRole");         // role of the logged-in user

    if (!savedUser) {                                           // nobody is logged in
        window.location.href = "index.html";                    // PAGE GUARD: send the visitor back to the register/login page
    } else {                                                    // someone is logged in
        welcomeBanner.textContent = "Welcome, " + savedUser + " (" + savedRole + ")";   // show "Welcome, Name (Role)" in the heading
    }                                                           // end of if/else
}                                                               // end of banner block

// ---------- LOGOUT ----------
const logoutBtn = document.getElementById("logoutBtn");        // the "Log Out" link <a id="logoutBtn"> in the navigation bar
if (logoutBtn) {                                                // run only on pages that have it
    logoutBtn.addEventListener("click", function (event) {      // run when the link is clicked
        event.preventDefault();                                 // stop the link from jumping immediately, so we can clear data first
        localStorage.removeItem("cvsuUser");                    // delete the saved name (this ends the session)
        localStorage.removeItem("cvsuRole");                    // delete the saved role
        window.location.href = "index.html";                    // go back to the register/login page
    });                                                         // end of click listener
}                                                               // end of logout block

// ---------- PRODUCT LISTINGS (add / edit / delete) ----------
const currentUser = localStorage.getItem("cvsuUser");           // the logged-in user's NAME, used as the listing "owner" (NOTE: names are not unique, so two vendors with the same name would share listings)

function escapeHTML(str) {                                      // makes text safe to place inside HTML so typed "<script>" cannot run
    return String(str ?? "").replace(/[&<>"']/g, ch => ({       // turn the value into text (null/undefined become ""), then replace each risky character
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"   // lookup table: risky character -> safe HTML code
    }[ch]));                                                    // look up the matching safe code for the character found
}                                                               // end of escapeHTML

function saveListings(list) {                                   // saves the whole list of listings
    localStorage.setItem("cvsuListings", JSON.stringify(list)); // convert the array to text and store it under "cvsuListings"
}                                                               // end of saveListings

function getListings() {                                        // reads all listings from storage
    const list = JSON.parse(localStorage.getItem("cvsuListings") || "[]");   // load the saved text and turn it into an array ([] if nothing saved)
    let changed = false;                                        // remembers whether we had to fix anything
    // Older listings had no id, so give them one
    list.forEach(function (item, i) {                           // loop over every listing (item) with its position (i)
        if (!item.id) { item.id = Date.now().toString() + i; changed = true; }   // no id yet: make a unique one from the time + position, and note the change
    });                                                         // end of loop
    if (changed) saveListings(list);                            // if any id was added, save the list again
    return list;                                                // give the list back to the caller
}                                                               // end of getListings

function createProductCard(item, showControls) {                // builds one product card; showControls = true adds Edit/Delete buttons (vendor page only)
    const card = document.createElement("div");                // create an empty <div> in memory
    card.className = "card";                                    // give it the CSS class "card" so it gets the card styling
    card.setAttribute("data-id", item.id);                      // store the listing id on the card (used to find it when editing/deleting)
    card.setAttribute("data-category", item.category);          // store the category on the card (used by the category filter)
    card.setAttribute("data-action", "Buy");                    // store the card type (all cards are "For Sale")

    const imgHTML = item.image                                  // if the vendor gave an image link...
        ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">`   // ...make an <img> tag (values escaped for safety)
        : "";                                                   // ...otherwise use no image

    // The next block builds the Edit/Delete buttons as an HTML string.
    // When showControls is false the string is empty, so buyers see no buttons.
    const controlsHTML = showControls ? `
        <div class="card-actions">
            <button type="button" class="edit-btn">Edit</button>
            <button type="button" class="delete-btn">Delete</button>
        </div>` : "";

    // The next block fills the card with the listing's details. Each ${...}
    // is replaced by a value: the image, the category badge, the shop name,
    // product name, price, description, contact, and the optional buttons.
    // escapeHTML() is used on every typed value so it can't inject HTML.
    card.innerHTML = `
        ${imgHTML}
        <span class="badge">${escapeHTML(item.category)}</span>
        <span class="badge badge-type">For Sale</span>
        <h3>${escapeHTML(item.business)}</h3>
        <p><strong>Product:</strong> ${escapeHTML(item.name)}</p>
        <p><strong>Price:</strong> ${escapeHTML(item.price)}</p>
        <p><strong>About:</strong> ${escapeHTML(item.desc)}</p>
        <p><strong>Contact:</strong> ${escapeHTML(item.contact)}</p>
        ${controlsHTML}
    `;
    return card;                                                // give the finished card back so the caller can put it on the page
}                                                               // end of createProductCard

const catalog = document.getElementById("businessCatalog");     // the container <div id="businessCatalog"> where cards are shown (businesses.html and owner.html)
const addProductForm = document.getElementById("addProductForm"); // the vendor's publish form (only on owner.html)
const isVendorPage = !!addProductForm;                          // true only on owner.html (!! turns "found / not found" into true / false)

// Show saved listings (vendors only see their own)
if (catalog) {                                                  // run only on pages that have the catalog container
    getListings().forEach(function (item) {                     // go through every saved listing
        if (isVendorPage && item.owner && item.owner !== currentUser) return;   // on the vendor page, skip listings owned by someone else (listings with NO owner still show to everyone)
        catalog.prepend(createProductCard(item, isVendorPage)); // build the card (with buttons only on the vendor page) and put it at the top of the catalog
    });                                                         // end of loop
}                                                               // end of "show saved listings"

// Add / edit / delete (vendor dashboard only)
if (catalog && addProductForm) {                                // run only on owner.html, where both exist
    let editingId = null;                                       // id of the listing being edited; null means we are adding a new one

    const submitBtn   = addProductForm.querySelector('button[type="submit"]');   // the "Publish Product to Market" button
    const formHeading = document.querySelector("#sellFormSection .section-heading");   // the heading above the form
    const defaultBtnText = submitBtn.textContent;               // remember the button's normal text ("Publish Product to Market")
    const defaultHeading = formHeading ? formHeading.textContent : "";   // remember the normal heading text

    const cancelBtn = document.createElement("button");         // create a new button in memory for cancelling an edit
    cancelBtn.type = "button";                                  // make it a plain button so it doesn't submit the form
    cancelBtn.className = "cancel-edit-btn";                    // CSS class for its styling
    cancelBtn.textContent = "Cancel Edit";                      // the words on the button
    cancelBtn.style.display = "none";                           // hidden until the vendor starts editing
    submitBtn.after(cancelBtn);                                 // place it right after the submit button

    const exitEditMode = function () {                          // function that returns the form to "add new" mode
        editingId = null;                                       // we are no longer editing anything
        addProductForm.reset();                                 // clear all form fields
        submitBtn.textContent = defaultBtnText;                 // restore the normal button text
        if (formHeading) formHeading.textContent = defaultHeading;   // restore the normal heading text
        cancelBtn.style.display = "none";                       // hide the Cancel button again
        catalog.querySelectorAll(".card.editing").forEach(c => c.classList.remove("editing"));   // remove the "being edited" highlight from all cards
    };                                                          // end of exitEditMode

    cancelBtn.addEventListener("click", exitEditMode);          // clicking Cancel Edit runs exitEditMode

    // ----- Publish or save changes -----
    addProductForm.addEventListener("submit", function (event) {   // runs when the vendor submits the form
        event.preventDefault();                                 // stop the page reload

        const data = {                                          // collect the form values into one object
            business: document.getElementById("prodBusiness").value.trim(),   // shop name
            name:     document.getElementById("prodName").value.trim(),       // product or service name
            category: document.getElementById("prodCategory").value,          // chosen category
            price:    document.getElementById("prodPrice").value.trim(),      // price text
            image:    document.getElementById("prodImage").value.trim(),      // optional image link
            desc:     document.getElementById("prodDesc").value.trim(),       // description
            contact:  document.getElementById("prodContact").value.trim()     // contact and meet-up place
        };                                                      // end of data object

        const listings = getListings();                         // load all saved listings

        if (editingId) {                                        // we are saving changes to an existing listing
            const index = listings.findIndex(l => l.id === editingId);   // find its position in the list (-1 if not found)
            if (index !== -1) {                                 // it was found
                listings[index] = { ...listings[index], ...data };   // keep the old fields (id, owner) and overwrite the edited ones
                saveListings(listings);                         // save the updated list

                const oldCard = catalog.querySelector(`.card[data-id="${editingId}"]`);   // find the card currently shown for this listing
                const newCard = createProductCard(listings[index], true);   // build a fresh card with the new data
                if (oldCard) oldCard.replaceWith(newCard);      // swap the old card for the new one on screen
                else catalog.prepend(newCard);                  // (fallback) if the old card isn't there, just add the new one

                alert("Your listing has been updated!");        // confirm to the vendor
            }                                                   // end of "found" check
            exitEditMode();                                     // return the form to normal "add" mode
        } else {                                                // no editingId: this is a brand-new listing
            const newItem = { id: Date.now().toString(), owner: currentUser, ...data };   // new listing: unique id from the time, owner = logged-in name, plus the form data
            listings.push(newItem);                             // add it to the list
            saveListings(listings);                             // save the list
            catalog.prepend(createProductCard(newItem, true));  // show the new card at the top, with Edit/Delete buttons
            addProductForm.reset();                             // clear the form
            alert("Your business and product have been published to CVSU MARKET!");   // confirm to the vendor
        }                                                       // end of edit/add if-else

        filterCatalog();                                        // re-apply the current search/filter so the list stays consistent
    });                                                         // end of submit listener

    // ----- Edit / Delete buttons (one listener for all cards) -----
    catalog.addEventListener("click", function (event) {        // ONE listener on the container handles clicks for every card, even ones added later
        const card = event.target.closest(".card");             // which card was the click inside? (null if outside any card)
        if (!card) return;                                      // click wasn't on a card, ignore it
        const id = card.dataset.id;                             // read that card's listing id from its data-id attribute

        // DELETE
        if (event.target.closest(".delete-btn")) {              // was the Delete button clicked?
            if (!confirm("Delete this listing? This can't be undone.")) return;   // ask for confirmation; stop if the vendor says no
            saveListings(getListings().filter(l => l.id !== id));   // save the list again WITHOUT the deleted listing
            card.remove();                                      // remove the card from the page
            if (editingId === id) exitEditMode();               // if that listing was being edited, cancel the edit
            filterCatalog();                                    // refresh the filter (so "no results" shows if the list is now empty)
            return;                                             // done with this click
        }                                                       // end of delete

        // EDIT
        if (event.target.closest(".edit-btn")) {                // was the Edit button clicked?
            const item = getListings().find(l => l.id === id);  // find this card's listing in storage
            if (!item) return;                                  // not found, do nothing

            document.getElementById("prodBusiness").value = item.business;   // put the shop name into the form
            document.getElementById("prodName").value     = item.name;       // product name
            document.getElementById("prodCategory").value = item.category;   // category
            document.getElementById("prodPrice").value    = item.price;      // price
            document.getElementById("prodImage").value    = item.image || "";   // image link (blank if none)
            document.getElementById("prodDesc").value     = item.desc;       // description
            document.getElementById("prodContact").value  = item.contact;    // contact

            editingId = id;                                     // remember which listing is being edited (the submit handler checks this)
            submitBtn.textContent = "Save Changes";             // change the button text to match
            if (formHeading) formHeading.textContent = "Edit Your Listing";   // change the heading to match
            cancelBtn.style.display = "block";                  // show the Cancel Edit button

            catalog.querySelectorAll(".card.editing").forEach(c => c.classList.remove("editing"));   // clear any earlier highlight
            card.classList.add("editing");                      // highlight the card being edited

            document.getElementById("sellFormSection").scrollIntoView({ behavior: "smooth", block: "start" });   // scroll up to the form smoothly
        }                                                       // end of edit
    });                                                         // end of click listener
}                                                               // end of vendor tools

// ---------- FILTERING ----------
let selectedCategory = localStorage.getItem("cvsuCategory") || "All";   // current category filter; starts as "All" (or a leftover saved category from older code)
localStorage.removeItem("cvsuCategory"); // use it once so it doesn't stick forever

const searchBox   = document.querySelector(".search-bar input");   // the search text box (exists on businesses.html and contacts.html)
const catPillBtns = document.querySelectorAll(".cat-pill-btn");   // big category cards
const filterBtns  = document.querySelectorAll(".action-btn");     // filter buttons

function filterCatalog() {                                      // shows or hides cards based on the chosen category and the search text
    if (!catalog) return;                                       // pages without a catalog have nothing to filter

    const searchText = searchBox ? searchBox.value.trim().toLowerCase() : "";   // typed search text, lowercased ("" if there is no search box)
    const cards = catalog.querySelectorAll(".card");            // all cards currently in the catalog
    let visibleCount = 0;                                       // counts how many cards stay visible

    cards.forEach(function (card) {                             // check each card
        const matchCategory = selectedCategory === "All" || card.dataset.category === selectedCategory;   // true if "All" is chosen or the card's category matches
        const matchSearch   = card.textContent.toLowerCase().includes(searchText);   // true if the card's text (name, price, contact...) contains the search text

        const show = matchCategory && matchSearch;              // a card shows only if BOTH conditions are true
        card.style.display = show ? "" : "none";                // "" = normal display, "none" = hidden
        if (show) visibleCount++;                               // count the visible card
    });                                                         // end of loop

    // Keep both button groups highlighted in sync
    filterBtns.forEach(b => b.classList.toggle("active", b.dataset.category === selectedCategory));    // highlight the filter button that matches the current category
    catPillBtns.forEach(b => b.classList.toggle("active", b.dataset.category === selectedCategory));   // same for the big category buttons

    // "No results" message
    let msg = document.getElementById("noResults");             // look for the message paragraph
    if (!msg) {                                                 // first time: it doesn't exist yet
        msg = document.createElement("p");                      // create the paragraph
        msg.id = "noResults";                                   // give it an id so we can find it next time
        msg.style.cssText = "text-align:center; padding:20px; display:none;";   // simple styling, hidden by default
        msg.textContent = "No listings match your filters.";    // the message text
        catalog.after(msg);                                     // place it right after the catalog
    }                                                           // end of creation
    msg.style.display = visibleCount === 0 ? "block" : "none";  // show the message only when no card is visible
}                                                               // end of filterCatalog

filterBtns.forEach(function (btn) {                             // for each filter button...
    btn.addEventListener("click", function () {                 // ...when it is clicked
        selectedCategory = btn.dataset.category;                // remember the category stored in its data-category
        filterCatalog();                                        // apply the filter
    });                                                         // end of click listener
});                                                             // end of loop

catPillBtns.forEach(function (btn) {                            // for each big category button...
    btn.addEventListener("click", function () {                 // ...when it is clicked
        selectedCategory = btn.dataset.category;                // remember its category
        filterCatalog();                                        // apply the filter
        document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });   // scroll down to the catalog
    });                                                         // end of click listener
});                                                             // end of loop

if (searchBox) searchBox.addEventListener("input", filterCatalog);   // filter again on every keystroke, paste or clear in the search box

filterCatalog();                                                // run once when the page loads so the starting view is correct

// ---------- MOBILE MENU (hamburger) ----------
const menuIcon = document.querySelector(".home-header .menu-icon");   // the hamburger icon in the header
const mainHeader = document.querySelector(".home-header");      // the whole header (which has the navigation links)

if (menuIcon && mainHeader) {                                   // run only on pages that have both (owner.html has no hamburger, so it skips this)
    menuIcon.setAttribute("role", "button");                    // tell screen readers this icon acts as a button
    menuIcon.setAttribute("aria-label", "Toggle menu");         // give screen readers a name for it

    menuIcon.addEventListener("click", function () {            // when the icon is clicked...
        mainHeader.classList.toggle("nav-open");                // ...add/remove "nav-open" (CSS shows the links on phones when it is present)
    });                                                         // end of click listener

    // Close the menu after tapping a link
    mainHeader.querySelectorAll("nav a").forEach(function (link) {   // for every link inside the header's navigation...
        link.addEventListener("click", function () {            // ...when it is clicked
            mainHeader.classList.remove("nav-open");            // close the menu
        });                                                     // end of click listener
    });                                                         // end of loop
}                                                               // end of mobile menu block
