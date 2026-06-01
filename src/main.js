// Main logic for the Arabic Form Filler & PDF Exporter

// Default dotted placeholders to keep original document formatting when fields are empty
const defaultPlaceholders = {
    form_id: "1",
    circle_no: "118",
    circle_name: "حي البنوك",
    governorate: "بغداد",
    compiler_name: "أمان حسين",
    compiler_mobile: "07725927522",
    request_date: "/ / 202",
    request_no: "",
    applicant_name: "",
    wife_name: "",
    mother_name: "",
    barcode_no: "",
    request_type: "",
    address: "",
    applicant_signature: "",
    nearest_landmark: "",
    applicant_mobile: "",
    relationship_martyr: "",
    member_ally: "حكيم الشرشاب",
    member_support: "احسان حسين زاير",
    member_admin: "",
    chairman: "",
    committee_date: "/ / 202",
    
    // Form 2 (Official Letter) Defaults
    letter_hijri_date: "/ / 1447",
    letter_gregorian_date: "/ / 2026",
    letter_recipient: "",
    letter_subject: "",
    letter_body: "",
    letter_cc: "",
    letter_signer_title: "المساند",
    letter_signer_name: "احسان حسين زاير",
    letter_signer_dept: "(دائرة الرصافة الثامنة عشر)",
    letter_signer_date: "/ / 202"
};

// Checkbox / Select fields mapping for boxes in the inspection section
const checkboxFields = [
    "is_martyr", "is_wounded", "is_detainee", "is_quran",
    "is_friday_prayer", "is_unemployed", "is_high_achiever",
    "receipts_count", "owns_house"
];

// Sample demo data matching the user's paper image (Form 1)
const sampleData = {
    form_id: "1",
    circle_no: "118",
    circle_name: "حي البنوك",
    governorate: "بغداد",
    compiler_name: "أمان حسين",
    compiler_mobile: "07725927522",
    request_date: "31 / 5 / 2026",
    request_no: "2026/ب-3",
    applicant_name: "مسيف رحيم حسين جبار",
    wife_name: "ياسمين حبيب زاير الجبار",
    mother_name: "انتصار حبيب جبار",
    barcode_no: "24350",
    request_type: "هبة ( جديدة )",
    address: "بغداد - حي البنوك - محلة 315 - زقاق 12 - دار 4",
    applicant_signature: "مسيف رحيم",
    nearest_landmark: "جامع البنوك الكبير",
    applicant_mobile: "07706346217",
    is_martyr: "كلا",
    is_wounded: "كلا",
    is_detainee: "كلا",
    relationship_martyr: "لا يوجد",
    is_quran: "نعم",
    is_friday_prayer: "نعم",
    is_unemployed: "نعم",
    is_high_achiever: "كلا",
    receipts_count: "16",
    owns_house: "كلا",
    other_details: "صاحب الطلب ملتزم بالنشاطات الدينية ومن حفظة كتاب الله تعالى، وعائلته بحاجة ماسة للدعم السكني.",
    estimated_amount: "1,500,000 د.ع",
    member_ally: "حكيم الشرشاب",
    member_support: "احسان حسين زاير",
    member_admin: "جعفر الصادق",
    chairman: "أبو أحمد الموسوي",
    committee_date: "31 / 5 / 2026"
};

// Sample demo data for the Official Letter (Form 2)
const sampleLetterData = {
    letter_hijri_date: "15 / ذي الحجة / 1447",
    letter_gregorian_date: "01 / 06 / 2026",
    letter_recipient: "وزارة المالية / دائرة الموازنة المحترمون",
    letter_subject: "طلب تخصيص ومناقلة مبالغ مالية",
    letter_body: `نظراً لمقتضيات المصلحة العامة وبغية تمكين كوادرنا من تقديم أفضل الخدمات للمواطنين الكرام، نرجو تفضلكم بالموافقة على إيعازكم بمناقلة التخصيصات المالية اللازمة لتأهيل الدائرة الانتخابية الثامنة عشر في الرصافة.

حيث تعاني بناية الدائرة الحالية من أضرار إنشائية واضحة بالإضافة إلى تهالك شبكات الكهرباء والمنظومات الخدمية، مما يؤثر سلباً على سير العمل اليومي وتقديم الخدمة المطلوبة.

نثمن جهودكم الاستثنائية وتفانيكم المستمر في دعم المؤسسات الخدمية سائلين المولى عز وجل لكم السداد والتوفيق.`,
    letter_cc: `مكتب السيد المدير العام / للمتابعة
أرشيف اللجنة / للحفظ والقيد`,
    letter_signer_title: "المساند",
    letter_signer_name: "احسان حسين زاير",
    letter_signer_dept: "(دائرة الرصافة الثامنة عشر)",
    letter_signer_date: "01 / 06 / 2026"
};

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("docForm");
    const a4Page = document.getElementById("a4Page");
    
    // Toggles & Control Buttons
    const btnLoadSample = document.getElementById("btnLoadSample");
    const btnResetForm = document.getElementById("btnResetForm");
    const btnPrintPDF = document.getElementById("btnPrintPDF");
    
    const btnInkHandwritten = document.getElementById("btnInkHandwritten");
    const btnInkTyped = document.getElementById("btnInkTyped");
    
    // Mobile Tabs
    const tabEdit = document.getElementById("tabEdit");
    const tabPreview = document.getElementById("tabPreview");
    const sidebarContainer = document.getElementById("sidebarContainer");
    const previewContainer = document.getElementById("previewContainer");

    // Template Switcher Elements
    const templateSelector = document.getElementById("templateSelector");
    const pageHeaderTitle = document.getElementById("pageHeaderTitle");
    const sidebarSubtitle = document.getElementById("sidebarSubtitle");
    
    let currentTemplate = "form1"; // 'form1' or 'letter'

    // Initialize Page Ink Style
    a4Page.classList.add("ink-handwritten");

    // 1. Reactive Data Bindings (Auto-update preview as user types)
    function updatePreviewField(name, value) {
        const previewEl = document.getElementById(`pv-${name}`);
        if (!previewEl) return;

        if (checkboxFields.includes(name)) {
            // Checkboxes or small select boxes
            previewEl.innerText = value || "";
            if (value === "") {
                previewEl.classList.add("bg-gray-50/50");
            } else {
                previewEl.classList.remove("bg-gray-50/50");
            }
        } else if (["other_details", "letter_body", "letter_cc"].includes(name)) {
            // Textareas (preserve linebreaks)
            previewEl.style.whiteSpace = "pre-line";
            previewEl.innerText = value || "";
        } else {
            // Standard text inputs
            previewEl.innerText = value || "";
        }
    }

    // Set up form listeners
    form.addEventListener("input", (e) => {
        const { name, value } = e.target;
        if (name) {
            updatePreviewField(name, value);
            saveDraft();
        }
    });

    form.addEventListener("change", (e) => {
        const { name, value } = e.target;
        if (name) {
            updatePreviewField(name, value);
            saveDraft();
        }
    });

    // 2. Draft Autosave & Load from LocalStorage
    function saveDraft() {
        const activeSelector = currentTemplate === "form1" ? "#form1-inputs" : "#letter-inputs";
        const inputs = form.querySelectorAll(`${activeSelector} input, ${activeSelector} select, ${activeSelector} textarea`);
        const formData = {};
        inputs.forEach(input => {
            formData[input.name] = input.value;
        });
        localStorage.setItem(`formFillerDraft_${currentTemplate}`, JSON.stringify(formData));
    }

    function loadDraft() {
        const saved = localStorage.getItem(`formFillerDraft_${currentTemplate}`);
        if (saved) {
            try {
                const formData = JSON.parse(saved);
                applyDataToForm(formData);
            } catch (err) {
                console.error("Error loading draft", err);
            }
        } else {
            // Populate preview with the initial values from the form inputs themselves
            const activeSelector = currentTemplate === "form1" ? "#form1-inputs" : "#letter-inputs";
            const inputs = form.querySelectorAll(`${activeSelector} input, ${activeSelector} select, ${activeSelector} textarea`);
            inputs.forEach(input => {
                updatePreviewField(input.name, input.value);
            });
        }
    }

    function applyDataToForm(data) {
        Object.keys(data).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                input.value = data[key];
            }
            updatePreviewField(key, data[key]);
        });
    }

    // Template switcher logic
    templateSelector.addEventListener("change", (e) => {
        // Save current draft before switching
        saveDraft();

        currentTemplate = e.target.value;

        // Update titles
        if (currentTemplate === "form1") {
            pageHeaderTitle.innerText = "تعبئة نموذج (1)";
            sidebarSubtitle.innerText = "البنيان المرصوص - نموذج رقم (1)";
            
            // Toggle sidebar forms
            document.getElementById("form1-inputs").classList.remove("hidden");
            document.getElementById("letter-inputs").classList.add("hidden");

            // Toggle previews
            document.getElementById("pv-content-form1").classList.remove("hidden");
            document.getElementById("pv-content-letter").classList.add("hidden");
        } else {
            pageHeaderTitle.innerText = "طباعة كتاب رسمي";
            sidebarSubtitle.innerText = "البنيان المرصوص - كتاب رسمي";
            
            // Toggle sidebar forms
            document.getElementById("form1-inputs").classList.add("hidden");
            document.getElementById("letter-inputs").classList.remove("hidden");

            // Toggle previews
            document.getElementById("pv-content-form1").classList.add("hidden");
            document.getElementById("pv-content-letter").classList.remove("hidden");
        }

        // Load new template draft
        loadDraft();
        showToast(`تم الانتقال إلى: ${currentTemplate === "form1" ? "استمارة البيانات" : "الكتاب الرسمي"}`);
    });

    // 3. Control Action Event Listeners
    // Load Sample Data
    btnLoadSample.addEventListener("click", (e) => {
        e.preventDefault();
        const msg = currentTemplate === "form1" 
            ? "هل تريد ملء الاستمارة ببيانات نموذج افتراضي؟ سيؤدي ذلك لمسح التعديلات الحالية."
            : "هل تريد ملء الكتاب الرسمي ببيانات نموذج افتراضي؟ سيؤدي ذلك لمسح التعديلات الحالية.";
            
        if (confirm(msg)) {
            const dataToApply = currentTemplate === "form1" ? sampleData : sampleLetterData;
            applyDataToForm(dataToApply);
            saveDraft();
            showToast("تم تحميل النموذج الافتراضي بنجاح");
        }
    });

    // Reset Form Fields
    btnResetForm.addEventListener("click", (e) => {
        e.preventDefault();
        const msg = currentTemplate === "form1"
            ? "هل أنت متأكد من رغبتك في تفريغ كافة حقول الاستمارة الحالية؟"
            : "هل أنت متأكد من رغبتك في تفريغ كافة حقول الكتاب الرسمي الحالي؟";
            
        if (confirm(msg)) {
            const activeSelector = currentTemplate === "form1" ? "#form1-inputs" : "#letter-inputs";
            const inputs = form.querySelectorAll(`${activeSelector} input, ${activeSelector} select, ${activeSelector} textarea`);
            inputs.forEach(input => {
                input.value = "";
                updatePreviewField(input.name, "");
            });
            localStorage.removeItem(`formFillerDraft_${currentTemplate}`);
            showToast("تم إفراغ الحقول وحذف المسودة للنموذج الحالي");
        }
    });

    // Ink Style Toggle (Handwritten Blue Ink vs Standard Print Font)
    btnInkHandwritten.addEventListener("click", () => {
        a4Page.classList.remove("ink-typed");
        a4Page.classList.add("ink-handwritten");
        
        btnInkHandwritten.className = "px-3 py-1 rounded bg-blue-50 text-[#0056b3] font-black";
        btnInkTyped.className = "px-3 py-1 rounded text-gray-500 font-bold";
        showToast("نمط الخط: قلم جاف أزرق");
    });

    btnInkTyped.addEventListener("click", () => {
        a4Page.classList.remove("ink-handwritten");
        a4Page.classList.add("ink-typed");
        
        btnInkTyped.className = "px-3 py-1 rounded bg-blue-50 text-[#0056b3] font-black";
        btnInkHandwritten.className = "px-3 py-1 rounded text-gray-500 font-bold";
        showToast("نمط الخط: طباعة حاسوب");
    });

    // Print & Export to PDF
    btnPrintPDF.addEventListener("click", () => {
        // Validate basic form before print
        if (currentTemplate === "form1") {
            const nameField = form.querySelector('[name="applicant_name"]');
            if (!nameField.value.trim()) {
                alert("يرجى ملء اسم صاحب الطلب على الأقل قبل تصدير النموذج");
                nameField.focus();
                return;
            }
        } else {
            const recipientField = form.querySelector('[name="letter_recipient"]');
            if (!recipientField.value.trim()) {
                alert("يرجى ملء اسم الجهة المرسل إليها قبل تصدير الكتاب");
                recipientField.focus();
                return;
            }
        }

        // Trigger browser print dialog
        window.print();
    });

    // 4. Mobile Tabs Functionality
    tabEdit.addEventListener("click", () => {
        tabEdit.className = "px-3 py-1.5 text-xs font-black rounded-lg tab-active text-white bg-[#0056b3]";
        tabPreview.className = "px-3 py-1.5 text-xs font-black rounded-lg text-[#0056b3]";
        
        sidebarContainer.classList.remove("hidden");
        previewContainer.classList.add("hidden");
    });

    tabPreview.addEventListener("click", () => {
        tabPreview.className = "px-3 py-1.5 text-xs font-black rounded-lg tab-active text-white bg-[#0056b3]";
        tabEdit.className = "px-3 py-1.5 text-xs font-black rounded-lg text-[#0056b3]";
        
        sidebarContainer.classList.add("hidden");
        previewContainer.classList.remove("hidden");
        previewContainer.classList.add("flex");
    });

    // Responsive helper to restore proper views when resizing from mobile to desktop
    window.addEventListener("resize", () => {
        if (window.innerWidth >= 1024) {
            sidebarContainer.classList.remove("hidden");
            previewContainer.classList.remove("hidden");
            previewContainer.classList.add("flex");
        } else {
            // defaulting to edit tab on small screen resize
            tabEdit.click();
        }
    });

    // 5. Toast Notifications System
    function showToast(message) {
        // Check if toast element exists
        let toast = document.getElementById("toastNotification");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toastNotification";
            toast.className = "fixed bottom-8 left-6 right-6 lg:left-auto lg:right-6 lg:w-96 flex items-center justify-between bg-[#1a1c1e] text-white px-5 py-4 rounded-2xl shadow-2xl z-[200] opacity-0 translate-y-20 transition-all duration-500 pointer-events-none";
            document.body.appendChild(toast);
        }

        toast.innerHTML = `
            <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-green-400">check_circle</span>
                <span class="font-bold text-sm">${message}</span>
            </div>
            <button class="text-xs bg-white/10 px-3 py-1.5 rounded-lg font-black uppercase tracking-tighter hover:bg-white/20 transition-colors">إغلاق</button>
        `;

        // Add dismiss action
        toast.querySelector("button").onclick = () => {
            toast.classList.add("opacity-0", "translate-y-20");
            toast.classList.remove("translate-y-0");
        };

        // Show Toast
        toast.classList.remove("opacity-0", "translate-y-20");
        toast.classList.add("translate-y-0");

        // Auto Hide after 3.5 seconds
        setTimeout(() => {
            toast.classList.add("opacity-0", "translate-y-20");
            toast.classList.remove("translate-y-0");
        }, 3500);
    }

    // Load saved form draft on startup
    loadDraft();
});
