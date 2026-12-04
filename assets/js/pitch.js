/* ZION FILMS · the pitch form
   Checks the fields, runs two quiet spam checks (a hidden field and a minimum fill time), then sends.
   Sending: set data-endpoint on the form to the address of a form service or server. It receives a normal
   multipart POST (all fields plus the file). While data-endpoint is empty the form runs in preview mode:
   it validates and shows the thank-you, but sends nothing. A server-side check (for example Cloudflare
   Turnstile) should be added at the endpoint when the site goes live. */
(function () {
  var d = document, form = d.getElementById('pitch'), done = d.getElementById('pitch-done');
  if (!form) return;
  var MAX = 10 * 1024 * 1024, TYPES = /\.(pdf|docx?|fdx|txt)$/i, opened = Date.now();
  var status = form.querySelector('[data-status]'), fileLabel = form.querySelector('[data-file]'), count = form.querySelector('[data-count]');
  var file = form.elements.file, logline = form.elements.logline, btn = form.querySelector('button[type=submit]');

  /* the tag at the top decides what the form asks for: a pitch (writer, director, composer) or a message (press, partnerships, general) */
  var TEXT = {
    pitch: { title: 'Title of your project', 'title-err': 'Please add a title.', story: 'The story in a few lines', 'story-err': 'Please tell us the story in a few lines.',
             link: 'Link to your work', file: 'Script, synopsis or treatment. PDF, DOC, DOCX or FDX, up to 10 MB.', send: 'Send your pitch', done: "We'll read it." },
    other: { title: 'Subject', 'title-err': 'Please add a subject.', story: 'Your message', 'story-err': 'Please add your message.',
             link: 'Link', file: 'Anything that helps. PDF, DOC or DOCX, up to 10 MB.', send: 'Send message', done: "We'll be in touch." }
  };
  var topics = [].slice.call(form.querySelectorAll('input[name=topic]'));
  function kind() { var c = form.querySelector('input[name=topic]:checked'); return c ? c.getAttribute('data-kind') : 'pitch'; }
  function applyKind() {
    var k = kind(), set = TEXT[k];
    [].forEach.call(d.querySelectorAll('[data-l]'), function (el) { var v = set[el.getAttribute('data-l')]; if (v) el.textContent = v; });
    [].forEach.call(form.querySelectorAll('[data-only]'), function (el) { el.hidden = el.getAttribute('data-only') !== k; });
    form.elements.own_work.required = k === 'pitch';
    if (k !== 'pitch') { var w = wrapOf(form.elements.own_work); w.classList.remove('is-bad'); }
  }
  topics.forEach(function (r) { r.addEventListener('change', applyKind); });
  /* a link can open the form on a tag: pitch.html?topic=press | partnerships | general */
  var want = (location.search.match(/[?&]topic=([a-z]+)/) || [])[1];
  if (want) topics.forEach(function (r) { if (r.getAttribute('data-key') === want) r.checked = true; });

  function wrapOf(el) { return el.closest('.p-field, .p-check'); }
  function fileOk() { var f = file.files[0]; return !f || (f.size <= MAX && TYPES.test(f.name)); }
  function check(el) {
    var ok = el === file ? fileOk() : el.checkValidity(), w = wrapOf(el);
    if (w) w.classList.toggle('is-bad', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  var fields = [].slice.call(form.querySelectorAll('input:not([type=radio]):not([name=company_website]), textarea'));
  fields.forEach(function (el) {
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') check(el); });
    el.addEventListener('input', function () { var w = wrapOf(el); if (w && w.classList.contains('is-bad')) check(el); });
  });
  applyKind();
  logline.addEventListener('input', function () { count.textContent = logline.value.length + ' / 600'; });
  file.addEventListener('change', function () {
    var f = file.files[0];
    fileLabel.textContent = f ? f.name + ' · ' + (f.size / 1048576).toFixed(1) + ' MB' : 'Choose a file';
    check(file);
  });

  function finish(preview) {
    done.querySelector('[data-done-note]').textContent = preview ? 'Concept preview: the form is not connected yet, so nothing was sent.' : 'If it is right for us, you will hear back by email.';
    form.hidden = true; done.hidden = false; done.focus();
    done.scrollIntoView({ block: 'center', behavior: 'auto' });
  }
  d.querySelector('[data-again]').addEventListener('click', function () {
    form.reset(); applyKind(); count.textContent = '0 / 600'; fileLabel.textContent = 'Choose a file'; status.textContent = '';
    [].forEach.call(form.querySelectorAll('.is-bad'), function (w) { w.classList.remove('is-bad'); });
    done.hidden = true; form.hidden = false; opened = Date.now(); form.elements.name.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = fields.filter(function (el) { return !check(el); });
    if (bad.length) { status.textContent = 'Please check the marked fields.'; bad[0].focus(); return; }
    /* spam checks: bots fill the hidden field, or submit within a couple of seconds. Both end quietly. */
    if (form.elements.company_website.value || Date.now() - opened < 3000) { finish(!form.dataset.endpoint); return; }
    var url = form.dataset.endpoint;
    if (!url) { finish(true); return; }
    btn.disabled = true; status.textContent = 'Sending…';
    fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); finish(false); })
      .catch(function () { status.textContent = 'That did not go through. Please try again in a moment.'; })
      .then(function () { btn.disabled = false; });
  });
})();
