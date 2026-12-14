/* WANISCO — سكربت بسيط، من غير أي مكتبات */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "201113259201";
  var EMAIL = "mowaneys@gmail.com";

  /* ---------- سنة الفوتر ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- قائمة الموبايل ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "فتح القائمة");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeNav();
    });
  }

  /* ---------- نموذج طلب عرض السعر ---------- */
  var form = document.getElementById("quote-form");
  var note = document.getElementById("form-note");

  function setNote(text, state) {
    if (!note) return;
    note.textContent = text;
    note.classList.remove("is-error", "is-ok");
    if (state) note.classList.add(state);
  }

  function fieldOf(id) {
    var el = document.getElementById(id);
    return el ? el.closest(".field") : null;
  }

  /* عزل اتجاهي للقيم جوه نص عربي (RTL):
     - الأرقام/القيم اللاتينية تتلف بـ LRI (U+2066) ... PDI (U+2069) عشان تتعرض LTR وما تتقلبش.
     - القيم اللي فيها عربي تتلف بـ FSI (U+2068) ... PDI (U+2069) عشان اتجاهها يتحدد من محتواها. */
  var LRI = "\u2066", FSI = "\u2068", PDI = "\u2069";
  function isolate(value) {
    var v = String(value == null ? "" : value);
    var open = /[\u0600-\u06FF]/.test(v) ? FSI : LRI;
    return open + v + PDI;
  }

  function buildMessage(data) {
    var lines = [
      "طلب عرض سعر — ونيسكو للتوريدات العامة",
      "الاسم: " + isolate(data.name)
    ];
    if (data.company) lines.push("الجهة / الشركة: " + isolate(data.company));
    lines.push("رقم التواصل: " + isolate(data.phone));
    lines.push("الأصناف المطلوبة: " + isolate(data.need));
    return lines.join("\n");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var submitter = e.submitter || null;
      var channel = submitter && submitter.dataset ? submitter.dataset.channel : "whatsapp";

      var name = form.elements.name.value.trim();
      var company = form.elements.company.value.trim();
      var phone = form.elements.phone.value.trim();
      var need = form.elements.need.value.trim();

      ["q-name", "q-phone", "q-need"].forEach(function (id) {
        var f = fieldOf(id);
        if (f) f.classList.remove("has-error");
      });

      var missing = [];
      if (name.length < 2) missing.push("q-name");
      if (phone.replace(/\D/g, "").length < 8) missing.push("q-phone");
      if (need.length < 4) missing.push("q-need");

      if (missing.length) {
        missing.forEach(function (id) {
          var f = fieldOf(id);
          if (f) f.classList.add("has-error");
        });
        setNote("يرجى إدخال الاسم، ورقم تواصل صحيح، والأصناف المطلوبة.", "is-error");
        var first = document.getElementById(missing[0]);
        if (first) first.focus();
        return;
      }

      var body = buildMessage({ name: name, company: company, phone: phone, need: need });

      if (channel === "email") {
        window.location.href = "mailto:" + EMAIL +
          "?subject=" + encodeURIComponent("طلب عرض سعر — ونيسكو للتوريدات العامة") +
          "&body=" + encodeURIComponent(body);
        setNote("تم فتح برنامج البريد والطلب جاهز — اضغط إرسال.", "is-ok");
        return;
      }

      var wa = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(body);
      var win = window.open(wa, "_blank", "noopener");
      if (!win) window.location.href = wa;
      setNote("تم تجهيز الطلب على واتساب — أكمل الإرسال من هناك.", "is-ok");
    });
  }
})();
