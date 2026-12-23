
const $ = id => document.getElementById(id);

var savedKeys=[];
var savedValues=[];
function load(key,fallback){
 for(var i=0;i<savedKeys.length;i++){
  if(savedKeys[i]===key)return savedValues[i];
 }
 return fallback;
}
function save(key,value){
 for(var i=0;i<savedKeys.length;i++){
  if(savedKeys[i]===key){savedValues[i]=value;return;}
 }
 savedKeys.push(key);
 savedValues.push(value);
}
let language = load("maLanguage", "ar");

const t = (ar, en) => language === "ar" ? ar : en;

const initialCars = [
    [1, "Mercedes-Benz S500", "Mercedes-Benz", 2025, 580000, 0, "3.0L", "s500", "available"],
    [2, "Mercedes-Benz G63 AMG", "Mercedes-Benz", 2025, 950000, 0, "4.0L V8", "g63", "available"],
    [3, "Mercedes-Benz E300", "Mercedes-Benz", 2024, 310000, 12000, "2.0L", "e300", "available"],
    [4, "Mercedes-Benz C300", "Mercedes-Benz", 2025, 260000, 0, "2.0L", "c300", "coming"],

    [5, "BMW M5", "BMW", 2025, 680000, 0, "4.4L V8", "m5", "available"],
    [6, "BMW X7", "BMW", 2025, 590000, 0, "3.0L", "x7", "available"],
    [7, "BMW 740i", "BMW", 2024, 480000, 8000, "3.0L", "740i", "sold"],
    [8, "BMW X5", "BMW", 2025, 420000, 0, "3.0L", "x5", "available"],

    [9, "Audi RS7", "Audi", 2025, 620000, 0, "4.0L V8", "rs7", "available"],
    [10, "Audi Q8", "Audi", 2025, 450000, 0, "3.0L", "q8", "available"],
    [11, "Audi A8", "Audi", 2024, 390000, 15000, "3.0L", "a8", "sold"],
    [12, "Audi RS6", "Audi", 2025, 610000, 0, "4.0L V8", "rs6", "coming"],

    [13, "Range Rover Autobiography", "Range Rover", 2025, 850000, 0, "4.4L V8", "autobiography", "available"],
    [14, "Range Rover Sport", "Range Rover", 2025, 620000, 0, "3.0L", "sport", "available"],
    [15, "Range Rover Velar", "Range Rover", 2024, 320000, 9000, "2.0L", "velar", "available"],
    [16, "Range Rover Evoque", "Range Rover", 2025, 270000, 0, "2.0L", "evoque", "coming"],

    [17, "Toyota Land Cruiser", "Toyota", 2025, 420000, 0, "3.5L V6", "landcruiser", "available"],
    [18, "Toyota Prado", "Toyota", 2025, 310000, 0, "2.4L", "prado", "available"],
    [19, "Toyota Camry", "Toyota", 2025, 175000, 0, "2.5L", "camry", "available"],
    [20, "Toyota Hilux", "Toyota", 2024, 185000, 10000, "2.8L", "hilux", "sold"],

    [21, "Porsche 911 Turbo S", "Porsche", 2025, 1200000, 0, "3.8L", "911", "available"],
    [22, "Porsche Cayenne", "Porsche", 2025, 570000, 0, "3.0L", "cayenne", "available"],
    [23, "Porsche Panamera", "Porsche", 2025, 680000, 0, "2.9L", "panamera", "coming"],
    [24, "Porsche Macan", "Porsche", 2024, 360000, 7000, "2.0L", "macan", "sold"]
];
var initialCarObjects=[];
for(var carIndex=0;carIndex<initialCars.length;carIndex++){
 var item=initialCars[carIndex];
 initialCarObjects.push({
  id:item[0],name:item[1],brand:item[2],year:item[3],price:item[4],
  mileage:item[5],engine:item[6],image:"images/"+item[7]+".jpg",status:item[8]
 });
}

let cars = load("maCars", initialCarObjects);
let favorites = load("maFavorites", []);
let compareList = load("maCompare", []);
let requests = load("maRequests", []);
let messages = load("maMessages", []);
let bookings = load("maBookings", []);

let selectedCar = null;
let loggedIn = false;
let notificationTimer;

function escapeHTML(value){
 if(value===null || value===undefined)value="";
 var text=String(value),result="";
 for(var i=0;i<text.length;i++){
  var c=text[i];
  if(c==="&")result+="&amp;";
  else if(c==="<")result+="&lt;";
  else if(c===">")result+="&gt;";
  else if(c==='"')result+="&quot;";
  else if(c==="'")result+="&#39;";
  else result+=c;
 }
 return result;
}

function safeImage(value) {
    const path = String(value===null || value===undefined ? "" : value);
    return /^(images\/[\w./-]+\.(jpg|jpeg|png|webp)|https:\/\/[^\s]+)$/i.test(path)
        ? escapeHTML(path)
        : "images/placeholder.jpg";
}

function formatPrice(price) {
    return Number(price).toLocaleString("en-US") + t(" د.ل", " LYD");
}

function statusText(status) {
    const labels = {
        available: t("متوفرة", "Available"),
        coming: t("قادمة قريباً", "Coming Soon"),
        reserved: t("محجوزة", "Reserved"),
        sold: t("مباعة", "Sold")
    };

    return labels[status] || status;
}

function notify(message) {
    const notification = $("notification");

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

function emptyState(message) {
    return `
        <div class="empty-state">
            <i class="fa-solid fa-car"></i>
            <p>${escapeHTML(message)}</p>
        </div>
    `;
}

function showPage(pageId) {
    if (pageId === "dashboard" && !loggedIn) {
        pageId = "login";
    }

    if (pageId === "login" && loggedIn) {
        pageId = "dashboard";
    }

    if (!$(pageId) || !$(pageId).classList.contains("page")) {
        pageId = "home";
    }

    eachItem(document.querySelectorAll(".page"),page => {
        page.classList.remove("active");
    });

    $(pageId).classList.add("active");
    $("carsBootstrap").media = pageId === "cars" ? "all" : "not all";

    eachItem(document.querySelectorAll(".site-link"),link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + pageId
        );
    });

    if (pageId === "dashboard") renderDashboard();
    if (pageId === "favorites") renderFavorites();
    if (pageId === "compare") renderCompare();
    if (pageId === "home") startCounters();

    const navbar = $("mainNavbar");

    if (navbar.classList.contains("is-open")) {
        navbar.classList.remove("is-open");
        $("menuToggle").setAttribute("aria-expanded", "false");
    }

    window.scrollTo(0, 0);
}

function navigate(pageId) {
    if (location.hash === "#" + pageId) {
        showPage(pageId);
    } else {
        location.hash = pageId;
    }
}

window.addEventListener("hashchange", () => {
    showPage(location.hash.slice(1) || "home");
});

function changeLanguage() {
    language = language === "ar" ? "en" : "ar";

    save("maLanguage", language);

    applyLanguage();
}

function applyLanguage() {
    document.documentElement.lang = language;

    document.documentElement.dir =
        language === "ar" ? "rtl" : "ltr";

    $("languageBtn").textContent =
        language === "ar" ? "EN" : "AR";

    eachItem(document.querySelectorAll("[data-ar][data-en]"),element => {
        element.textContent = element.dataset[language];
    });

    eachItem(document.querySelectorAll("[data-placeholder-ar]"),element => {
        element.placeholder = language === "ar"
            ? element.dataset.placeholderAr
            : element.dataset.placeholderEn;
    });

    renderAll();

    if (selectedCar !== null) {
        renderDetails(selectedCar);
    }

    if (loggedIn) renderDashboard();
}

$("languageBtn").addEventListener("click", changeLanguage);

$("menuToggle").addEventListener("click", function () {
    var menu = $("mainNavbar");
    var isOpen = menu.classList.toggle("is-open");
    this.setAttribute("aria-expanded", String(isOpen));
});

function carCard(car, columnClass) {
    const favoriteActive = containsItem(favorites,car.id) ? "active" : "";
    const compareActive = containsItem(compareList,car.id) ? "active" : "";

    return `
        <div class="${columnClass}">
            <article class="car-card">

                <div class="car-image">
                    <span class="status-badge ${escapeHTML(car.status)}">
                        ${statusText(car.status)}
                    </span>

                    <img src="${safeImage(car.image)}"
                         alt="${escapeHTML(car.name)}"
                         loading="lazy">
                </div>

                <div class="car-info">

                    <p class="car-brand">${escapeHTML(car.brand)}</p>

                    <h3>${escapeHTML(car.name)}</h3>

                    <div class="car-specs">

                        <span>
                            <i class="fa-solid fa-calendar"></i>
                            ${car.year}
                        </span>

                        <span>
                            <i class="fa-solid fa-gauge-high"></i>
                            ${Number(car.mileage).toLocaleString()} km
                        </span>

                        <span>
                            <i class="fa-solid fa-gears"></i>
                            ${escapeHTML(car.engine)}
                        </span>

                    </div>

                    <p class="car-price">
                        ${formatPrice(car.price)}
                    </p>

                    <div class="car-actions">

                        <button class="gold-btn"
                                onclick="openDetails(${car.id})">
                            ${t("التفاصيل", "Details")}
                        </button>

                        <button class="favorite-btn ${favoriteActive}"
                                aria-label="${t("المفضلة", "Favorite")}"
                                onclick="toggleFavorite(${car.id})">
                            <i class="fa-solid fa-heart"></i>
                        </button>

                        <button class="compare-btn ${compareActive}"
                                aria-label="${t("المقارنة", "Compare")}"
                                onclick="toggleCompare(${car.id})">
                            <i class="fa-solid fa-scale-balanced"></i>
                        </button>

                    </div>
                </div>
            </article>
        </div>
    `;
}

function renderCars(list,containerId){
    var html="";
    var columnClass = containerId === "carsContainer" ? "col-md-6 col-lg-4" : "vehicle-slot";
    for(var i=0;i<list.length;i++)html+=carCard(list[i], columnClass);
    if(list.length===0)html=emptyState(t("لا توجد سيارات","No vehicles found"));
    $(containerId).innerHTML=html;
}

function filterCars(){
 var search=$("searchInput").value.trim().toLowerCase();
 var brand=$("brandFilter").value;
 var sort=$("sortFilter").value;
 var lowText=$("minPrice").value;
 var highText=$("maxPrice").value;
 var low=lowText===""?0:Number(lowText);
 var high=highText===""?Infinity:Number(highText);
 var invalid=low<0 || high<0 || low>high;
 var result=[];
 for(var i=0;i<cars.length;i++){
  var car=cars[i];
  var text=(car.name+" "+car.brand+" "+car.year).toLowerCase();
  if(!invalid && (car.status==="available" || car.status==="reserved") &&
    text.indexOf(search)>=0 && (brand==="all" || car.brand===brand) &&
    car.price>=low && car.price<=high)result.push(car);
 }
 for(var x=0;sort!=="default" && x<result.length-1;x++){
  for(var y=0;y<result.length-1-x;y++){
   var first=result[y],second=result[y+1];
   if((sort==="low" && first.price>second.price) ||
      (sort==="high" && first.price<second.price) ||
      (sort==="new" && first.year<second.year)){
    result[y]=second;result[y+1]=first;
   }
  }
 }
 $("searchSummary").textContent=invalid
  ? t("اجعل السعر الأدنى أقل من السعر الأعلى، واستخدم أرقامًا موجبة.","Use non-negative prices with minimum no greater than maximum.")
  : t("عدد السيارات المطابقة ","Matching vehicles ")+result.length;
 $("noSearchResults").hidden=invalid || result.length>0;
 if(result.length)renderCars(result,"carsContainer");
 else $("carsContainer").innerHTML="";
}
$("searchInput").addEventListener("input", filterCars);
$("brandFilter").addEventListener("change", filterCars);
$("sortFilter").addEventListener("change", filterCars);

$("resetFilters").addEventListener("click", () => {
    $("searchInput").value = "";
    $("brandFilter").value = "all";
    $("sortFilter").value = "default";

    filterCars();
});

function renderAll() {
    renderCars(
        selectItems(cars,car => car.status === "available").slice(0, 6),
        "featuredCars"
    );

    renderCars(
        selectItems(cars,car => car.status === "coming"),
        "comingCars"
    );

    renderCars(
        selectItems(cars,car => car.status === "sold"),
        "soldCars"
    );

    filterCars();
    renderFavorites();
    renderCompare();

    $("favoriteCount").textContent = favorites.length;
}

function openDetails(id) {
    selectedCar = id;

    renderDetails(id);
    navigate("details");
}

function detailCar(id){
 for(var i=0;i<cars.length;i++)if(cars[i].id===id)return cars[i];
 return null;
}
function rearPhoto(car){
 for(var i=0;i<initialCarObjects.length;i++)if(initialCarObjects[i].image===car.image)return car.image.slice(0,-4)+'-rear.jpg';
 return '';
}
function detailView(id,back){
 var car=detailCar(id);
 if(!car)return;
 var rear=rearPhoto(car);
 $('detailPhoto').src=safeImage(back && rear?rear:car.image);
 $('detailFront').setAttribute('aria-pressed',!back);
 if($('detailBack'))$('detailBack').setAttribute('aria-pressed',back);
}
function renderDetails(id){
 var car=detailCar(id);
 if(!car){$('carDetails').innerHTML=emptyState(t('السيارة غير موجودة','Vehicle not found'));return;}
 var rear=rearPhoto(car);
 var question=t('مرحبًا، أريد الاستفسار عن ','Hello, I would like to ask about ')+car.name+' '+car.year+' — '+formatPrice(car.price);
 $('carDetails').innerHTML=`<div class="details-layout"><div>
 <img id="detailPhoto" class="detailPhoto" src="${safeImage(car.image)}" alt="${escapeHTML(car.name)}">
 <div class="detailViews"><button id="detailFront" type="button" class="outline-btn" aria-pressed="true" onclick="detailView(${car.id},false)">${t('الأمامية','Front')}</button>
 ${rear?'<button id="detailBack" type="button" class="outline-btn" aria-pressed="false" onclick="detailView('+car.id+',true)">'+t('الخلفية','Rear')+'</button>':''}</div>
</div>
 <div><div class="detailInfo"><p class="car-brand">${escapeHTML(car.brand)}</p><h2>${escapeHTML(car.name)}</h2><p class="car-price">${formatPrice(car.price)}</p>
 <dl class="detailSpecs"><div><dt>${t('سنة الصنع','Year')}</dt><dd>${car.year}</dd></div><div><dt>${t('المسافة','Mileage')}</dt><dd>${Number(car.mileage).toLocaleString()} km</dd></div><div><dt>${t('المحرك','Engine')}</dt><dd dir="ltr">${escapeHTML(car.engine)}</dd></div><div><dt>${t('الحالة','Status')}</dt><dd>${statusText(car.status)}</dd></div></dl>
 <div class="detailActions"><a class="gold-btn" target="_blank" rel="noopener" href="https://wa.me/218912930303?text=${encodeURIComponent(question)}">${t('استفسر عبر واتساب','Ask on WhatsApp')}</a>
 ${car.status==='available'?'<button class="outline-btn" onclick="reserveCar('+car.id+')">'+t('احجز السيارة','Reserve vehicle')+'</button>':''}
 <button class="outline-btn" onclick="toggleFavorite(${car.id})">${t('المفضلة','Favorite')}</button><button class="outline-btn" onclick="toggleCompare(${car.id})">${t('المقارنة','Compare')}</button><a class="outline-btn" href="#cars">${t('العودة للسيارات','Back to vehicles')}</a></div></div></div></div>`;
}

function toggleFavorite(id) {
    if (containsItem(favorites,id)) {
        favorites = selectItems(favorites,item => item !== id);

        notify(t("تمت الإزالة من المفضلة", "Removed from favorites"));
    } else {
        favorites.push(id);

        notify(t("تمت الإضافة للمفضلة", "Added to favorites"));
    }

    save("maFavorites", favorites);

    renderAll();
}

function renderFavorites(){
 var selected=[];
 for(var i=0;i<cars.length;i++){
  for(var j=0;j<favorites.length;j++)if(cars[i].id===favorites[j])selected.push(cars[i]);
 }
 if(selected.length)renderCars(selected,'favoritesContainer');
 else $('favoritesContainer').innerHTML='<div class="selection-slot"><div class="selectionEmpty"><h3>'+t('مفضلتك بانتظار سيارتك القادمة','Save your next vehicle here')+'</h3><p>'+t('اضغط القلب على أي سيارة لإضافتها هنا.','Tap the heart on a vehicle to add it here.')+'</p><a class="gold-btn" href="#cars">'+t('استكشف السيارات','Explore vehicles')+'</a></div></div>';
}
function toggleCompare(id){
 var found=-1;
 for(var i=0;i<compareList.length;i++)if(compareList[i]===id)found=i;
 if(found>=0){compareList.splice(found,1);notify(t('أزيلت السيارة من المقارنة','Vehicle removed from comparison'));}
 else{
  if(compareList.length>=3){notify(t('يمكن مقارنة ثلاث سيارات. أزل سيارة لإضافة أخرى.','Compare up to three vehicles. Remove one to add another.'));return;}
  if(!detailCar(id))return;
  compareList.push(id);notify(t('أضيفت السيارة إلى المقارنة','Vehicle added to comparison'));
 }
 save('maCompare',compareList);renderAll();
}
function clearCompare(){compareList=[];save('maCompare',compareList);renderAll();}
function renderCompare(){
 var selected=[];
 for(var i=0;i<compareList.length;i++){
  var car=detailCar(compareList[i]);if(car)selected.push(car);
 }
 if(!selected.length){
  $('compareTable').innerHTML='<tr><td class="selectionEmpty"><h3>'+t('قارن قبل أن تختار','Compare before choosing')+'</h3><p>'+t('اختر حتى ثلاث سيارات من زر المقارنة في بطاقة السيارة.','Select up to three vehicles using the comparison button.')+'</p><a class="gold-btn" href="#cars">'+t('اختر السيارات','Choose vehicles')+'</a></td></tr>';return;
 }
 var labels=[t('السيارة','Vehicle'),t('السعر','Price'),t('الماركة','Make'),t('السنة','Year'),t('المحرك','Engine'),t('المسافة','Mileage'),t('الحالة','Status')];
 var html='<tr><th scope="row">'+selected.length+' / 3<br><a class="outline-btn" href="#cars">'+t('أضف سيارة','Add vehicle')+'</a></th>';
 for(var i=0;i<selected.length;i++){
  var car=selected[i];
  html+='<td><img class="comparePhoto" src="'+safeImage(car.image)+'" alt="'+escapeHTML(car.name)+'"><button class="outline-btn" onclick="openDetails('+car.id+')">'+t('تفاصيل السيارة','Vehicle details')+'</button></td>';
 }
 html+='</tr>';
 for(var r=0;r<labels.length;r++){
  html+='<tr><th scope="row">'+labels[r]+'</th>';
  for(var c=0;c<selected.length;c++){
   var car=selected[c];
   var values=[escapeHTML(car.name),formatPrice(car.price),escapeHTML(car.brand),car.year,escapeHTML(car.engine),Number(car.mileage).toLocaleString()+' km',statusText(car.status)];
   html+='<td>'+values[r]+'</td>';
  }
  html+='</tr>';
 }
 html+='<tr><th scope="row"><button class="outline-btn" onclick="clearCompare()">'+t('مسح المقارنة','Clear comparison')+'</button></th>';
 for(var i=0;i<selected.length;i++)html+='<td><button class="delete-btn" onclick="toggleCompare('+selected[i].id+')">'+t('إزالة السيارة','Remove vehicle')+'</button></td>';
 $('compareTable').innerHTML=html+'</tr>';
}

function reserveCar(id) {
    const car = findItem(cars,car => car.id === id);

    if (!car || car.status !== "available") return;

    const name = prompt(t("أدخل اسمك الكامل", "Enter your full name"));

    if (!name || !name.trim()) return;

    const phone = prompt(t("أدخل رقم هاتفك", "Enter your phone number"));

    if (!phone || !cleanPhone(phone)) {
        notify(t("رقم الهاتف غير صحيح", "Invalid phone number"));
        return;
    }

    if (!confirm(t("هل تريد تأكيد الحجز؟", "Confirm reservation?"))) {
        return;
    }

    bookings.push({
        id: Date.now(),
        carId: id,
        carName: car.name,
        name: name.trim(),
        phone: "+"+cleanPhone(phone),
        date: new Date().toLocaleDateString()
    });

    car.status = "reserved";

    save("maBookings", bookings);
    save("maCars", cars);

    renderAll();
    renderDetails(id);

    notify(t("تم تسجيل الحجز محلياً", "Reservation saved locally"));
}

var nextImportNumber=1944;
function cleanPhone(value){
 var arabic="٠١٢٣٤٥٦٧٨٩",persian="۰۱۲۳۴۵۶۷۸۹",result="";
 for(var i=0;i<value.length;i++){
  var c=value[i];
  if(arabic.indexOf(c)>=0)c=String(arabic.indexOf(c));
  if(persian.indexOf(c)>=0)c=String(persian.indexOf(c));
  if(c===" " || c==="-" || c==="(" || c===")")continue;
  if((c>="0" && c<="9") || (c==="+" && result===""))result+=c;
  else return "";
 }
 if(result.indexOf("00")===0)result="+"+result.slice(2);
 if(result.indexOf("+")===0)result=result.slice(1);
 if(result.length===10 && result[0]==="0")result="218"+result.slice(1);
 if(result.indexOf("218")!==0 || result.length!==12)return "";
 return result;
}
$("importForm").onsubmit=function(event){
 event.preventDefault();
 var status=$("importStatus");
 var name=$("customerName").value.trim();
 var phone=cleanPhone($("customerPhone").value);
 var brand=$("requestedBrand").value.trim();
 var model=$("requestedModel").value.trim();
 var year=Number($("requestedYear").value);
 var budget=Number($("budget").value);
 if(name.length<2 || !phone || !brand || !model || year<1990 ||
    year>new Date().getFullYear()+1 || year%1!==0 || !isFinite(budget) || budget<=0){
  status.textContent=t("راجع الاسم والماركة والموديل والسنة والميزانية. استخدم رقم هاتف ليبي صحيحًا.","Check the name, make, model, year and budget. Use a valid Libyan phone number.");
  return;
 }
 var request={id:nextImportNumber,code:nextImportNumber+"Ma",stage:0,name:name,phone:"+"+phone,brand:brand,model:model,year:year,budget:budget,notes:$("notes").value.trim(),date:new Date().toLocaleDateString()};
 nextImportNumber++;
 requests.push(request);
 save("maRequests",requests);
 event.target.reset();
 status.textContent=t("تم تسجيل طلبك. رقم الطلب ","Your order has been recorded. Order number ")+request.code+" — "+brand+" "+model+" — "+formatPrice(budget);
};
$("contactForm").onsubmit=function(event){
 event.preventDefault();
 var name=$("contactName").value.trim();
 var email=$("contactEmail").value.trim();
 var text=$("contactMessage").value.trim();
 var status=$("contactStatus");
 if(name.length<2 || text.length<10){
  status.textContent=t("اكتب اسمًا من حرفين ورسالة من عشرة أحرف على الأقل.","Enter a name of at least 2 characters and a message of at least 10 characters.");
  return;
 }
 messages.push({id:Date.now(),name:name,email:email,message:text,date:new Date().toLocaleDateString()});
 save("maMessages",messages);
 event.target.reset();
 status.textContent=t("تم حفظ رسالتك.","Your message has been saved.");
};
$("loginForm").addEventListener("submit", event => {
    event.preventDefault();

    const username = $("username").value.trim();
    const password = $("password").value;

    if (username === "admin" && password === "MA2026") {
        loggedIn = true;

        

        $("loginMessage").textContent = "";

        event.target.reset();

        navigate("dashboard");

        notify(t("مرحباً بك في لوحة الإدارة", "Welcome to the dashboard"));
    } else {
        $("loginMessage").textContent =
            t("بيانات الدخول غير صحيحة", "Invalid login credentials");
    }
});

$("logoutBtn").addEventListener("click", () => {
    loggedIn = false;

    

    navigate("login");

    notify(t("تم تسجيل الخروج", "Logged out"));
});

function renderDashboard() {
    if (!loggedIn) return;

    const available = selectItems(cars,car => car.status === "available").length;
    const sold = selectItems(cars,car => car.status === "sold").length;
    const reserved = selectItems(cars,car => car.status === "reserved").length;

    var revenue=0;
    for(var i=0;i<cars.length;i++){
        if(cars[i].status==="sold")revenue+=Number(cars[i].price);
    }

    const stats = [
        ["fa-car", cars.length, t("إجمالي السيارات", "Total Vehicles")],
        ["fa-check", available, t("السيارات المتوفرة", "Available")],
        ["fa-handshake", sold, t("السيارات المباعة", "Sold")],
        ["fa-bookmark", reserved, t("السيارات المحجوزة", "Reserved")],
        ["fa-money-bill", formatPrice(revenue), t("قيمة السيارات المباعة", "Sold Vehicle Value")],
        ["fa-ship", requests.length, t("طلبات الاستيراد", "Import Requests")],
        ["fa-envelope", messages.length, t("الرسائل", "Messages")],
        ["fa-users", bookings.length, t("الحجوزات", "Bookings")]
    ];

    $("dashboardStats").innerHTML = mapItems(stats,stat => `
        <div>
            <div class="dashboard-card">
                <i class="fa-solid ${stat[0]}"></i>
                <h3>${stat[1]}</h3>
                <p>${stat[2]}</p>
            </div>
        </div>
    `).join("");

    $("adminCarsTable").innerHTML = mapItems(cars,car => `
        <tr>
            <td>${escapeHTML(car.name)}</td>
            <td>${car.year}</td>
            <td>${formatPrice(car.price)}</td>
            <td>${statusText(car.status)}</td>
            <td>

                <button class="edit-btn"
                        onclick="editCar(${car.id})">
                    ${t("تعديل", "Edit")}
                </button>

                <button class="delete-btn"
                        onclick="deleteCar(${car.id})">
                    ${t("حذف", "Delete")}
                </button>

            </td>
        </tr>
    `).join("");

    renderRequests();
    renderMessages();
    renderBookings();
}

$("carForm").addEventListener("submit", event => {
    event.preventDefault();

    if (!loggedIn) return;

    const editId = Number($("editCarId").value);

    const car = {
        id: editId || Date.now(),
        name: $("carName").value.trim(),
        brand: $("carBrand").value.trim(),
        year: Number($("carYear").value),
        price: Number($("carPrice").value),
        mileage: Number($("carMileage").value),
        engine: $("carEngine").value.trim(),
        image: $("carImage").value.trim(),
        status: $("carStatus").value
    };

    if (editId) {
        cars = mapItems(cars,item =>
            item.id === editId ? car : item
        );
    } else {
        cars.push(car);
    }

    save("maCars", cars);

    event.target.reset();

    $("editCarId").value = "";

    updateBrandFilter();
    renderAll();
    renderDashboard();

    notify(t("تم حفظ السيارة بنجاح", "Vehicle saved successfully"));
});

function editCar(id) {
    if (!loggedIn) return;

    const car = findItem(cars,car => car.id === id);

    if (!car) return;

    $("editCarId").value = car.id;
    $("carName").value = car.name;
    $("carBrand").value = car.brand;
    $("carYear").value = car.year;
    $("carPrice").value = car.price;
    $("carMileage").value = car.mileage;
    $("carEngine").value = car.engine;
    $("carImage").value = car.image;
    $("carStatus").value = car.status;

    $("carForm").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteCar(id) {
    if (!loggedIn) return;

    if (!confirm(t("هل تريد حذف السيارة؟", "Delete this vehicle?"))) {
        return;
    }

    cars = selectItems(cars,car => car.id !== id);
    favorites = selectItems(favorites,item => item !== id);
    compareList = selectItems(compareList,item => item !== id);

    save("maCars", cars);
    save("maFavorites", favorites);
    save("maCompare", compareList);

    if (Number($("editCarId").value) === id) {
        $("carForm").reset();
        $("editCarId").value = "";
    }

    updateBrandFilter();
    renderAll();
    renderDashboard();

    notify(t("تم حذف السيارة", "Vehicle deleted"));
}

function updateBrandFilter() {
    const select = $("brandFilter");
    const current = select.value;

    var brands=[];
    for(var i=0;i<cars.length;i++){
        var exists=false;
        for(var j=0;j<brands.length;j++){
            if(brands[j]===cars[i].brand)exists=true;
        }
        if(!exists)brands.push(cars[i].brand);
    }

    select.innerHTML = "";

    const all = new Option(t("جميع الشركات", "All Brands"), "all");

    all.dataset.ar = "جميع الشركات";
    all.dataset.en = "All Brands";

    select.add(all);

    eachItem(brands,brand => {
        select.add(new Option(brand, brand));
    });

    select.value = containsItem(brands,current) ? current : "all";
}

function orderStages(){
 if(language==="ar")return ["تم الاستلام","قيد المراجعة","تم الشراء","قيد الشحن","التخليص الجمركي","جاهزة للتسليم","تم التسليم","ملغي"];
 return ["Received","Under review","Purchased","In transit","Customs clearance","Ready for delivery","Delivered","Cancelled"];
}
function renderRequests(){
 var stages=orderStages();
 var html="<tr><th>"+t("رقم الطلب","Order")+"</th><th>"+t("الاسم","Name")+"</th><th>"+t("الهاتف","Phone")+"</th><th>"+t("السيارة","Vehicle")+"</th><th>"+t("الميزانية","Budget")+"</th><th>"+t("الحالة","Status")+"</th><th>"+t("الإجراء","Action")+"</th></tr>";
 for(var i=0;i<requests.length;i++){
  var r=requests[i],options="";
  for(var j=0;j<stages.length;j++)options+='<option value="'+j+'" '+(j===(r.stage||0)?'selected':'')+'>'+stages[j]+'</option>';
  html+='<tr><td><bdi dir="ltr">'+escapeHTML(r.code)+'</bdi></td><td>'+escapeHTML(r.name)+'</td><td><bdi dir="ltr">'+escapeHTML(r.phone)+'</bdi></td><td>'+escapeHTML(r.brand+" "+r.model+" "+r.year)+'</td><td>'+formatPrice(r.budget)+'</td><td><select class="site-select" aria-label="'+t("حالة الطلب","Order status")+'" onchange="setOrderStage('+i+',this.value)">'+options+'</select></td><td><button class="delete-btn" onclick="deleteRequest('+r.id+')">'+t("حذف","Delete")+'</button></td></tr>';
 }
 $("requestsTable").innerHTML=html;
}
function setOrderStage(index,value){
 if(!loggedIn)return;
 var stage=Number(value);
 if(stage<0 || stage>7 || stage%1!==0 || !requests[index])return;
 requests[index].stage=stage;
 save("maRequests",requests);
 notify(t("تم تحديث حالة الطلب","Order status updated"));
 $("trackingResult").textContent="";
}
function trackOrder(event){
 if(event)event.preventDefault();
 var code=$("trackingCode").value.trim().toLowerCase();
 var phone=cleanPhone($("trackingPhone").value);
 var result=$("trackingResult"),row=null;
 for(var i=0;i<requests.length;i++){
  if(requests[i].code.toLowerCase()===code && cleanPhone(requests[i].phone)===phone && phone)row=requests[i];
 }
 if(!row){result.textContent=t("لم نجد طلبًا مطابقًا. راجع الرقم والهاتف.","No matching order. Check the number and phone.");return false;}
 var stages=orderStages(),stage=row.stage||0;
 var html='<h3>'+escapeHTML(row.brand+" "+row.model)+'</h3><p><bdi dir="ltr">'+escapeHTML(row.code)+'</bdi></p>';
 if(stage===7)html+='<p>'+stages[7]+'</p>';
 else{
  html+='<ol class="orderSteps">';
  for(var j=0;j<7;j++)html+='<li '+(j===stage?'aria-current="step"':'')+' class="'+(j<=stage?'complete':'')+'">'+stages[j]+'</li>';
  html+='</ol>';
 }
 result.innerHTML=html;
 return false;
}
function deleteRequest(id) {
    if (!loggedIn) return;

    requests = selectItems(requests,request => request.id !== id);

    save("maRequests", requests);

    renderDashboard();
}

function renderMessages() {
    $("messagesContainer").innerHTML = messages.length
        ? mapItems(messages,message => `
            <div class="message-card">
                <h4>${escapeHTML(message.name)}</h4>
                <p>${escapeHTML(message.email)}</p>
                <p>${escapeHTML(message.message)}</p>
                <small>${escapeHTML(message.date)}</small>

                <button class="delete-btn"
                        onclick="deleteMessage(${message.id})">
                    ${t("حذف", "Delete")}
                </button>
            </div>
        `).join("")
        : emptyState(t("لا توجد رسائل", "No messages"));
}

function deleteMessage(id) {
    if (!loggedIn) return;

    messages = selectItems(messages,message => message.id !== id);

    save("maMessages", messages);

    renderDashboard();
}

function renderBookings() {
    let container = $("bookingsContainer");

    if (!container) {
        container = document.createElement("div");

        container.id = "bookingsContainer";

        $("logoutBtn").before(container);
    }

    container.innerHTML = `
        <h3 class="space-top-large">
            ${t("حجوزات السيارات", "Vehicle Reservations")}
        </h3>

        <div class="table-scroll">
            <table class="site-table">
                <thead>
                    <tr>
                        <th>${t("العميل", "Customer")}</th>
                        <th>${t("الهاتف", "Phone")}</th>
                        <th>${t("السيارة", "Vehicle")}</th>
                        <th>${t("التاريخ", "Date")}</th>
                        <th>${t("العمليات", "Actions")}</th>
                    </tr>
                </thead>

                <tbody>
                    ${mapItems(bookings,booking => `
                        <tr>
                            <td>${escapeHTML(booking.name)}</td>
                            <td>${escapeHTML(booking.phone)}</td>
                            <td>${escapeHTML(booking.carName)}</td>
                            <td>${escapeHTML(booking.date)}</td>
                            <td>
                                <button class="delete-btn"
                                        onclick="cancelBooking(${booking.id})">
                                    ${t("إلغاء الحجز", "Cancel")}
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function cancelBooking(id) {
    if (!loggedIn) return;

    const booking = findItem(bookings,item => item.id === id);

    if (!booking) return;

    if (!confirm(t("هل تريد إلغاء الحجز؟", "Cancel reservation?"))) {
        return;
    }

    const car = findItem(cars,item => item.id === booking.carId);

    if (car && car.status === "reserved") {
        car.status = "available";
    }

    bookings = selectItems(bookings,item => item.id !== id);

    save("maCars", cars);
    save("maBookings", bookings);

    renderAll();
    renderDashboard();

    notify(t("تم إلغاء الحجز", "Reservation cancelled"));
}

function startCounters(){
 var available=0,coming=0,sold=0;
 for(var i=0;i<cars.length;i++){
  if(cars[i].status==="available")available++;
  if(cars[i].status==="coming")coming++;
  if(cars[i].status==="sold")sold++;
 }
 $("stat-available").textContent=available;
 $("stat-coming").textContent=coming;
 $("stat-sold").textContent=sold;
 $("stat-requests").textContent=requests.length;
}
document.addEventListener("error", event => {
    if (event.target.tagName !== "IMG") return;

    if (event.target.dataset.fallback) return;

    event.target.dataset.fallback = "true";

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">
        <rect width="800" height="450" fill="#171717"/>
        <text x="400" y="215" text-anchor="middle" fill="#c9a86a" font-size="36" font-family="Arial">MA AUTO GALLERY</text>
        <text x="400" y="260" text-anchor="middle" fill="#aaaaaa" font-size="18" font-family="Arial">Vehicle Image</text>
    </svg>`;

    event.target.src =
        "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}, true);

updateBrandFilter();
applyLanguage();
showPage(location.hash.slice(1) || "home");



var movie=document.querySelector("#home video");
var motionButton=document.getElementById("motion");
function videoLabel(){
 if(movie.paused){
  motionButton.textContent="▶";
  motionButton.setAttribute("aria-label","تشغيل الفيديو");
 }else{
  motionButton.textContent="❚❚";
  motionButton.setAttribute("aria-label","إيقاف الفيديو");
 }
}
function startVideo(){
 movie.muted=true;
 var playing=movie.play();
 if(playing)playing.catch(function(){videoLabel();});
}
if(movie && motionButton){
 motionButton.hidden=false;
 movie.onplaying=videoLabel;
 movie.onpause=videoLabel;
 motionButton.onclick=function(){
  if(movie.paused)startVideo();
  else movie.pause();
 };
 videoLabel();
 startVideo();
}

function chooseBrand(brand){
 document.getElementById("brandFilter").value=brand;
 document.getElementById("searchInput").value="";
 navigate("cars");
 filterCars();
}

$("resetFilters").addEventListener("click",function(){
 $("minPrice").value="";
 $("maxPrice").value="";
 filterCars();
});

$("trackingCode").oninput=$("trackingPhone").oninput=function(){$("trackingResult").textContent="";};

function selectItems(items,condition){
 var result=[];
 for(var i=0;i<items.length;i++)if(condition(items[i]))result.push(items[i]);
 return result;
}
function mapItems(items,convert){
 var result=[];
 for(var i=0;i<items.length;i++)result.push(convert(items[i]));
 return result;
}
function findItem(items,condition){
 for(var i=0;i<items.length;i++)if(condition(items[i]))return items[i];
 return undefined;
}
function containsItem(items,value){
 for(var i=0;i<items.length;i++)if(items[i]===value)return true;
 return false;
}
function eachItem(items,action){
 for(var i=0;i<items.length;i++)action(items[i]);
}
