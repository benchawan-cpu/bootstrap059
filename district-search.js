// กำหนดลำดับอำเภอตามการ์ดในไฟล์
const districts = [
    "เมือง",
    "หัวหิน",
    "ปราณบุรี",
    "สามร้อยยอด",
    "กุยบุรี",
    "ทับสะแก",
    "บางสะพาน",
    "บางสะพานน้อย"
];

// ตรวจสอบว่ากำลังอยู่หน้าไหน
const mainPage = document.querySelector("main[data-page]");
const page = mainPage ? mainPage.dataset.page : "";

// ช่องค้นหา
const searchForm = document.getElementById("districtSearch");
const searchInput = document.getElementById("districtInput");

// จัดรูปแบบคำค้นหา
function normalizeDistrict(value) {
    value = value.trim()
        .replace(/\s+/g, "")
        .replace(/^อำเภอ/, "");

    if (value === "เมืองประจวบคีรีขันธ์" ||
        value === "เมืองประจวบ") {
        return "เมือง";
    }

    return value;
}

// เมื่อกดปุ่มค้นหา
if (searchForm) {
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const keyword = normalizeDistrict(searchInput.value);

        if (keyword && !districts.includes(keyword)) {
            alert("กรุณากรอกชื่ออำเภอให้ถูกต้อง");
            return;
        }

        const target = page === "food"
            ? "food.html"
            : "places.html";

        window.location.href = target
            + (keyword ? "?district=" 
            + encodeURIComponent(keyword) : "");
    });
}

// รับชื่ออำเภอจาก URL
const params = new URLSearchParams(window.location.search);
const selectedDistrict = normalizeDistrict(
    params.get("district") || ""
);

if (searchInput) {
    searchInput.value = selectedDistrict;
}

// แสดงผลเฉพาะอำเภอที่ค้นหา
if (mainPage) {
    const cards = mainPage.querySelectorAll("section.card");
    let count = 0;

    cards.forEach(function(card, index) {

        // การ์ด 2 ใบต่อ 1 อำเภอ
        const district = districts[Math.floor(index / 2)];

        card.dataset.district = district;

        const show = !selectedDistrict ||
                     district === selectedDistrict;

        card.hidden = !show;

        if (show) {
            count++;
        }

        // เพิ่มแผนที่เฉพาะหน้าอาหาร
        if (page === "food") {
            const title = card.querySelector("h2");

            if (title && district) {
                addFoodMap(card, title.textContent, district);
            }
        }
    });

    // แสดงจำนวนผลการค้นหา
    const result = document.createElement("div");
    result.className = "district-result";

    const message = document.createElement("p");

    message.textContent = selectedDistrict
        ? "ผลการค้นหา : อำเภอ" + selectedDistrict
          + " จำนวน " + count + " รายการ"
        : "แสดงทั้งหมด " + count + " รายการ";

    result.appendChild(message);

    // ปุ่มสลับระหว่างอาหารกับที่เที่ยว
    const switchLink = document.createElement("a");

    switchLink.className = "district-link";

    switchLink.textContent = page === "food"
        ? "ดูสถานที่ท่องเที่ยว"
        : "ดูร้านอาหาร";

    switchLink.href = (page === "food"
        ? "places.html" : "food.html")
        + (selectedDistrict ? "?district="
        + encodeURIComponent(selectedDistrict) : "");

    result.appendChild(switchLink);

    // ปุ่มแสดงทั้งหมด
    const allLink = document.createElement("a");
    allLink.className = "district-link";
    allLink.textContent = "แสดงทั้งหมด";
    allLink.href = page + ".html";

    result.appendChild(allLink);

    mainPage.querySelector("h1").after(result);
}

// ฟังก์ชันเพิ่มแผนที่ร้านอาหาร
function addFoodMap(card, name, district) {

    const location = district === "เมือง"
        ? "เมืองประจวบคีรีขันธ์"
        : district;

    const query = encodeURIComponent(
        name + " อำเภอ" + location + " ประจวบคีรีขันธ์"
    );

    const mapBox = document.createElement("div");
    mapBox.className = "food-map";

    const mapTitle = document.createElement("p");
    mapTitle.textContent = "📍 แผนที่ร้านอาหาร";
    mapTitle.className = "food-map-title";

    const iframe = document.createElement("iframe");

    iframe.src = "https://maps.google.com/maps?q="
        + query + "&z=15&output=embed";

    iframe.loading = "lazy";
    iframe.title = "แผนที่ " + name;
    iframe.allowFullscreen = true;

    const mapLink = document.createElement("a");

    mapLink.href = "https://www.google.com/maps/search/?api=1&query="
        + query;

    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "เปิดใน Google Maps";

    mapBox.appendChild(mapTitle);
    mapBox.appendChild(iframe);
    mapBox.appendChild(mapLink);

    card.appendChild(mapBox);
}
