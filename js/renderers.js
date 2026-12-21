// js/renderers.js
// CVNova — 13 professional CV layout archetypes

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Every fixed label printed on the CV. Users can change all of them in the builder.
export const DEFAULT_LABELS = {
  bannerResumeOf: 'Resume of',
  contact: 'Contact',
  email: 'E-mail', phone: 'Cell', address: 'Address', linkedin: 'LinkedIn', github: 'GitHub', website: 'Website',
  tel: 'Telephone',
  eduExam: 'Exam / Degree', eduInstitute: 'Institute / Board', eduResult: 'Result / Details', eduYear: 'Year',
  declDate: 'Date', declPlace: 'Place', declSign: 'Signature'
};
let LABELS = { ...DEFAULT_LABELS };
function L(key) { return esc(LABELS[key] ?? DEFAULT_LABELS[key] ?? ''); }

function bullets(text) {
  const lines = String(text || '').split('\n').map(l => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean);
  if (!lines.length) return '';
  return `<ul class="cv-bullets">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
}

function skillsRender(content, style = 'chips') {
  const items = String(content || '').split(',').map(x => x.trim()).filter(Boolean);
  if (!items.length) return '';
  if (style === 'bars') {
    return `<div class="cv-skillbars">${items.map((k, i) => {
      const pct = 65 + ((k.length * 7 + i * 11) % 31);
      return `<div class="cv-skillbar"><span class="cv-skillbar-label">${esc(k)}</span>
        <span class="cv-skillbar-track"><span style="width:${pct}%"></span></span></div>`;
    }).join('')}</div>`;
  }
  if (style === 'dots') {
    return `<div class="cv-skilldots">${items.map((k, i) => {
      const d = 3 + ((k.length + i) % 3);
      return `<div class="cv-skilldot-row"><span>${esc(k)}</span>
        <span class="dots">${[1,2,3,4,5].map(n => `<i class="${n <= d ? 'on' : ''}"></i>`).join('')}</span></div>`;
    }).join('')}</div>`;
  }
  if (style === 'list') {
    return `<ul class="cv-dot-list">${items.map(k => `<li>${esc(k)}</li>`).join('')}</ul>`;
  }
  return `<div class="cv-chips">${items.map(k => `<span>${esc(k)}</span>`).join('')}</div>`;
}

function tableRender(items, type) {
  if (!items || !items.length) return '';
  if (type === 'education') {
    return `<table class="cv-table cv-table-edu">
      <thead><tr><th>${L('eduExam')}</th><th>${L('eduInstitute')}</th><th>${L('eduResult')}</th><th>${L('eduYear')}</th></tr></thead>
      <tbody>${items.map(it => `<tr>
        <td><strong>${esc(it.degree || '')}</strong>${it.location ? `<div class="sub">${esc(it.location)}</div>` : ''}</td>
        <td>${esc(it.school || '')}</td>
        <td>${esc(it.details || '')}</td>
        <td class="nowrap">${esc(it.dates || '')}</td>
      </tr>`).join('')}</tbody>
    </table>`;
  }
  if (type === 'personal') {
    return `<table class="cv-table cv-table-kv"><tbody>${items.map(it => `<tr>
      <th>${esc(it.label || '')}</th><td>: ${esc(it.value || '')}</td>
    </tr>`).join('')}</tbody></table>`;
  }
  if (type === 'references') {
    return `<div class="cv-ref-grid">${items.map(it => `<div class="cv-ref-card">
      <strong>${esc(it.name || '')}</strong>
      <div>${esc(it.designation || '')}${it.organization ? `, ${esc(it.organization)}` : ''}</div>
      <div class="muted">${[it.email, it.phone].filter(Boolean).map(esc).join(' · ')}</div>
      ${it.relationship ? `<div class="muted">${esc(it.relationship)}</div>` : ''}
    </div>`).join('')}</div>`;
  }
  return '';
}

function renderItems(sec, style = 'default') {
  const list = sec.items || [];
  if (!list.length) return '';
  if (sec.type === 'education' && style === 'table') return tableRender(list, 'education');
  if (sec.type === 'personal' && style === 'table') return tableRender(list, 'personal');
  if (sec.type === 'references' && style === 'grid') return tableRender(list, 'references');

  return list.map(it => {
    if (sec.type === 'experience') {
      return `<div class="cv-item">
        <div class="cv-item-head">
          <div><strong>${esc(it.role || '')}</strong>${it.company ? ` — ${esc(it.company)}` : ''}${it.location ? ` <span class="cv-loc">(${esc(it.location)})</span>` : ''}</div>
          <span class="cv-dates">${esc(it.dates || '')}</span>
        </div>${bullets(it.bullets)}
      </div>`;
    }
    if (sec.type === 'education') {
      return `<div class="cv-item">
        <div class="cv-item-head">
          <div><strong>${esc(it.degree || '')}</strong>${it.school ? ` — ${esc(it.school)}` : ''}${it.location ? ` <span class="cv-loc">(${esc(it.location)})</span>` : ''}</div>
          <span class="cv-dates">${esc(it.dates || '')}</span>
        </div>${it.details ? `<div class="cv-sub">${esc(it.details)}</div>` : ''}
      </div>`;
    }
    if (sec.type === 'projects') {
      return `<div class="cv-item">
        <div class="cv-item-head"><div><strong>${esc(it.name || '')}</strong>${it.role ? ` — ${esc(it.role)}` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div>
        ${it.description ? `<p class="cv-desc">${esc(it.description)}</p>` : ''}
        ${it.link ? `<div class="cv-link">${esc(it.link)}</div>` : ''}
      </div>`;
    }
    if (sec.type === 'certifications') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.name || '')}</strong>${it.issuer ? ` — ${esc(it.issuer)}` : ''}${it.id ? ` <span class="cv-loc">(ID: ${esc(it.id)})</span>` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div></div>`;
    }
    if (sec.type === 'languages') {
      return `<div class="cv-lang-row"><strong>${esc(it.name || '')}</strong>${it.level ? `: ${esc(it.level)}` : ''}</div>`;
    }
    if (sec.type === 'references') {
      return `<div class="cv-item"><strong>${esc(it.name || '')}</strong><div>${esc(it.designation || '')}${it.organization ? `, ${esc(it.organization)}` : ''}</div><div class="cv-sub">${[it.email, it.phone].filter(Boolean).map(esc).join(' · ')}</div>${it.relationship ? `<div class="cv-sub">${esc(it.relationship)}</div>` : ''}</div>`;
    }
    if (sec.type === 'personal') {
      return `<div class="cv-kv-row"><strong>${esc(it.label || '')}:</strong> <span>${esc(it.value || '')}</span></div>`;
    }
    if (sec.type === 'awards') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.name || '')}</strong>${it.issuer ? ` — ${esc(it.issuer)}` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div>${it.description ? `<p class="cv-desc">${esc(it.description)}</p>` : ''}</div>`;
    }
    if (sec.type === 'training') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.name || '')}</strong>${it.institution ? ` — ${esc(it.institution)}` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div>${it.description ? `<p class="cv-desc">${esc(it.description)}</p>` : ''}</div>`;
    }
    if (sec.type === 'volunteering') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.role || '')}</strong>${it.organization ? ` — ${esc(it.organization)}` : ''}${it.location ? ` <span class="cv-loc">(${esc(it.location)})</span>` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div>${it.description ? `<p class="cv-desc">${esc(it.description)}</p>` : ''}</div>`;
    }
    if (sec.type === 'publications') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.title || '')}</strong>${it.journal ? ` — ${esc(it.journal)}` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div>${it.authors ? `<div class="cv-sub">${esc(it.authors)}</div>` : ''}${it.link ? `<div class="cv-link">${esc(it.link)}</div>` : ''}</div>`;
    }
    if (sec.type === 'memberships') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.name || '')}</strong>${it.role ? ` — ${esc(it.role)}` : ''}${it.organization ? `, ${esc(it.organization)}` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div></div>`;
    }
    if (sec.type === 'custom') {
      return `<div class="cv-item"><div class="cv-item-head"><div><strong>${esc(it.title || '')}</strong>${it.subtitle ? ` — ${esc(it.subtitle)}` : ''}</div><span class="cv-dates">${esc(it.dates || '')}</span></div>${it.description ? `<p class="cv-desc">${esc(it.description)}</p>` : ''}</div>`;
    }
    return '';
  }).join('');
}

function declarationBlock(sec, headClass = 'cv-h2') {
  if (!sec.visible) return '';
  const line = v => esc(v) || '____________';
  return `<section class="cv-section cv-declaration">
    <h2 class="${headClass}">${esc(sec.title || 'Declaration')}</h2>
    <p class="cv-p">${esc(sec.content || 'I hereby declare that all the information provided above is true to the best of my knowledge and belief.')}</p>
    <div class="cv-sign-row"><span>${L('declDate')}: ${line(sec.date)}</span><span>${L('declPlace')}: ${line(sec.place)}</span><span>${L('declSign')}: ${line(sec.signature)}</span></div>
  </section>`;
}

function sectionBlock(sec, opts = {}) {
  if (!sec.visible) return '';
  if (sec.type === 'declaration') return declarationBlock(sec, opts.boxed ? 'cv-h2 cv-h2-boxed' : opts.bar ? 'cv-h2 cv-h2-bar' : 'cv-h2');
  const head = opts.boxed
    ? `<h2 class="cv-h2 cv-h2-boxed">${esc(sec.title)}</h2>`
    : opts.bar
      ? `<h2 class="cv-h2 cv-h2-bar">${esc(sec.title)}</h2>`
      : `<h2 class="cv-h2">${esc(sec.title)}</h2>`;
  let body = '';
  if (sec.type === 'summary') body = `<p class="cv-p">${esc(sec.content || '')}</p>`;
  else if (sec.type === 'skills' || sec.type === 'interests') body = skillsRender(sec.content, opts.skillStyle || 'chips');
  else if (sec.type === 'education' && opts.itemStyle === 'table') body = tableRender(sec.items, 'education');
  else if (sec.type === 'personal' && opts.itemStyle === 'table') body = tableRender(sec.items, 'personal');
  else if (sec.type === 'references' && opts.itemStyle === 'grid') body = tableRender(sec.items, 'references');
  else body = renderItems(sec, opts.itemStyle || 'default');
  return `<section class="cv-section">${head}${body}</section>`;
}

function contactRow(p) {
  const items = [
    p.phone && `📞 ${esc(p.phone)}`,
    p.email && `✉ ${esc(p.email)}`,
    p.location && `📍 ${esc(p.location)}`,
    p.linkedin && `🔗 ${esc(p.linkedin)}`,
    p.github && `💻 ${esc(p.github)}`,
    p.website && `🌐 ${esc(p.website)}`
  ].filter(Boolean);
  if (!items.length) return '';
  return `<div class="cv-contact-row">${items.join(' <span class="sep">|</span> ')}</div>`;
}

function photoBlock(p, d, cls = 'cv-photo') {
  // Photo is required on every CV, so it always renders.
  if (d.photo && d.photo.show === false) d = { ...d, photo: { ...d.photo, show: true } };
  const initials = (p.fullName || 'YN').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
  return p.photo
    ? `<div class="${cls}"><img src="${p.photo}" alt=""></div>`
    : `<div class="${cls} cv-photo-init">${esc(initials)}</div>`;
}

function splitSections(sections, layout) {
  const vis = sections.filter(s => s.visible);
  if (layout === 'single') return { main: vis, side: [], all: vis };
  return {
    main: vis.filter(s => s.column !== 'sidebar'),
    side: vis.filter(s => s.column === 'sidebar'),
    all: vis
  };
}

/* ---------- 1. BD Banner Top ---------- */
function archetypeBannerBD(state, d, template) {
  const { personal: p, sections } = state;
  const { all } = splitSections(sections, 'single');
  const isTable = template.archetype === 'bd-table';
  const opts = { bar:true, skillStyle:'list', itemStyle: isTable ? 'table' : 'default' };
  return `<div class="cv-archetype arch-banner-bd">
    <header class="cv-banner-top">
      <div class="cv-banner-bar"><span>${L('bannerResumeOf')}</span></div>
      <div class="cv-banner-info">
        <h1>${esc(p.fullName)}</h1>
        ${p.title ? `<div class="cv-banner-title">${esc(p.title)}</div>` : ''}
        <div class="cv-banner-contact">
          ${p.email ? `${L('email')}: ${esc(p.email)}<br>` : ''}
          ${p.phone ? `${L('phone')}: ${esc(p.phone)}<br>` : ''}
          ${p.location ? `${L('address')}: ${esc(p.location)}` : ''}
          ${p.linkedin ? `<br>${L('linkedin')}: ${esc(p.linkedin)}` : ''}
          ${p.github ? `<br>${L('github')}: ${esc(p.github)}` : ''}
        </div>
      </div>
      ${photoBlock(p, d, 'cv-banner-photo')}
    </header>
    <div class="cv-body">
      ${all.map(s => {
        if (s.type === 'education' && isTable) return `<section class="cv-section"><h2 class="cv-h2 cv-h2-bar">${esc(s.title)}</h2>${tableRender(s.items, 'education')}</section>`;
        if (s.type === 'personal' && isTable) return `<section class="cv-section"><h2 class="cv-h2 cv-h2-bar">${esc(s.title)}</h2>${tableRender(s.items, 'personal')}</section>`;
        if (s.type === 'references' && isTable) return `<section class="cv-section"><h2 class="cv-h2 cv-h2-bar">${esc(s.title)}</h2>${tableRender(s.items, 'references')}</section>`;
        return sectionBlock(s, opts);
      }).join('')}
    </div>
  </div>`;
}

/* ---------- 2. Classic Boxed ---------- */
function archetypeClassicBoxed(state, d, template) {
  const { personal: p, sections } = state;
  const { all } = splitSections(sections, 'single');
  const isTable = template.archetype === 'ats-table';
  const opts = { boxed:true, skillStyle:'list', itemStyle: isTable ? 'table' : 'default' };
  return `<div class="cv-archetype arch-classic-boxed">
    <header class="cv-boxed-head">
      <div>
        <h1>${esc(p.fullName)}</h1>
        ${p.title ? `<div class="cv-boxed-title">${esc(p.title)}</div>` : ''}
        ${contactRow(p)}
      </div>
      ${photoBlock(p, d)}
    </header>
    ${all.map(s => {
      if (s.type === 'education' && isTable) return `<section class="cv-section"><h2 class="cv-h2 cv-h2-boxed">${esc(s.title)}</h2>${tableRender(s.items, 'education')}</section>`;
      if (s.type === 'personal') return `<section class="cv-section"><h2 class="cv-h2 cv-h2-boxed">${esc(s.title)}</h2>${tableRender(s.items, 'personal')}</section>`;
      if (s.type === 'references') return `<section class="cv-section"><h2 class="cv-h2 cv-h2-boxed">${esc(s.title)}</h2>${tableRender(s.items, 'references')}</section>`;
      return sectionBlock(s, opts);
    }).join('')}
  </div>`;
}

/* ---------- 3. Sidebar Left / Dark / Bars ---------- */
function archetypeSidebarLeft(state, d, template) {
  const { personal: p, sections } = state;
  const { main, side } = splitSections(sections, d.layout === 'single' ? 'single' : 'sidebar-left');
  const dark = template.archetype === 'sidebar-dark';
  const useBars = template.archetype === 'sidebar-bars';
  const sideOpts = { boxed:false, skillStyle: useBars ? 'bars' : 'dots', itemStyle:'default' };
  const mainOpts = { boxed:false, skillStyle:'list', itemStyle:'default' };
  return `<div class="cv-archetype arch-sidebar-left ${dark ? 'is-dark' : ''}">
    <aside class="cv-sidebar">
      ${photoBlock(p, d, 'cv-side-photo')}
      <h1 class="cv-side-name">${esc(p.fullName)}</h1>
      ${p.title ? `<div class="cv-side-title">${esc(p.title)}</div>` : ''}
      <div class="cv-side-contact">
        ${p.phone ? `<div>📞 ${esc(p.phone)}</div>` : ''}
        ${p.email ? `<div>✉ ${esc(p.email)}</div>` : ''}
        ${p.location ? `<div>📍 ${esc(p.location)}</div>` : ''}
        ${p.linkedin ? `<div>🔗 ${esc(p.linkedin)}</div>` : ''}
        ${p.github ? `<div>💻 ${esc(p.github)}</div>` : ''}
        ${p.website ? `<div>🌐 ${esc(p.website)}</div>` : ''}
      </div>
      ${side.map(s => s.type === 'skills'
        ? `<section class="cv-section"><h2 class="cv-h2 cv-side-h2">${esc(s.title)}</h2>${skillsRender(s.content, useBars ? 'bars' : 'dots')}</section>`
        : sectionBlock(s, sideOpts)).join('')}
    </aside>
    <main class="cv-main">
      ${main.map(s => sectionBlock(s, mainOpts)).join('')}
    </main>
  </div>`;
}

/* ---------- 4. Sidebar Right ---------- */
function archetypeSidebarRight(state, d, template) {
  const { personal: p, sections } = state;
  const { main, side } = splitSections(sections, d.layout === 'single' ? 'single' : 'sidebar-right');
  const opts = { boxed:false, skillStyle:'chips', itemStyle:'default' };
  return `<div class="cv-archetype arch-sidebar-right">
    <main class="cv-main">
      <header class="cv-top-head">
        <div>
          <h1>${esc(p.fullName)}</h1>
          ${p.title ? `<div class="cv-top-title">${esc(p.title)}</div>` : ''}
          ${contactRow(p)}
        </div>
        ${photoBlock(p, d)}
      </header>
      ${main.map(s => sectionBlock(s, opts)).join('')}
    </main>
    <aside class="cv-sidebar">
      ${side.map(s => s.type === 'skills'
        ? `<section class="cv-section"><h2 class="cv-h2 cv-side-h2">${esc(s.title)}</h2>${skillsRender(s.content, 'bars')}</section>`
        : sectionBlock(s, opts)).join('')}
    </aside>
  </div>`;
}

/* ---------- 5. Timeline ---------- */
function archetypeTimeline(state, d, template) {
  const { personal: p, sections } = state;
  const { main, side } = splitSections(sections, d.layout === 'single' ? 'single' : 'sidebar-left');
  const timeTypes = new Set(['experience','education','projects','training','volunteering','publications']);
  function timelineMain(sec) {
    if (!sec.visible) return '';
    if (!timeTypes.has(sec.type)) return sectionBlock(sec, { boxed:false, skillStyle:'list' });
    const items = sec.items || [];
    return `<section class="cv-section"><h2 class="cv-h2">${esc(sec.title)}</h2>
      <div class="cv-timeline">${items.map(it => `
        <div class="cv-tl-item">
          <div class="cv-tl-dot"></div>
          <div class="cv-tl-date">${esc(it.dates || '')}</div>
          <div class="cv-tl-body">
            <strong>${esc(it.role || it.degree || it.name || it.title || '')}</strong>
            <div class="cv-tl-sub">${esc(it.company || it.school || it.organization || it.subtitle || '')}${it.location ? ` · ${esc(it.location)}` : ''}</div>
            ${it.bullets ? bullets(it.bullets) : ''}
            ${it.details ? `<div class="cv-sub">${esc(it.details)}</div>` : ''}
            ${it.description ? `<p class="cv-desc">${esc(it.description)}</p>` : ''}
            ${it.link ? `<div class="cv-link">${esc(it.link)}</div>` : ''}
          </div>
        </div>`).join('')}</div></section>`;
  }
  return `<div class="cv-archetype arch-timeline">
    <aside class="cv-sidebar">
      ${photoBlock(p, d, 'cv-side-photo')}
      <h1 class="cv-side-name">${esc(p.fullName)}</h1>
      ${p.title ? `<div class="cv-side-title">${esc(p.title)}</div>` : ''}
      <div class="cv-side-contact">
        ${p.phone ? `<div>📞 ${esc(p.phone)}</div>` : ''}
        ${p.email ? `<div>✉ ${esc(p.email)}</div>` : ''}
        ${p.location ? `<div>📍 ${esc(p.location)}</div>` : ''}
        ${p.linkedin ? `<div>🔗 ${esc(p.linkedin)}</div>` : ''}
        ${p.github ? `<div>💻 ${esc(p.github)}</div>` : ''}
      </div>
      ${side.map(s => s.type === 'skills'
        ? `<section class="cv-section"><h2 class="cv-h2 cv-side-h2">${esc(s.title)}</h2>${skillsRender(s.content, 'bars')}</section>`
        : sectionBlock(s, { boxed:false, skillStyle:'list' })).join('')}
    </aside>
    <main class="cv-main">
      ${main.map(timelineMain).join('')}
    </main>
  </div>`;
}

/* ---------- 6. ATS Pure ---------- */
function archetypeATSPure(state, d, template) {
  const { personal: p, sections } = state;
  const { all } = splitSections(sections, 'single');
  const opts = { boxed:false, skillStyle:'list', itemStyle:'default' };
  return `<div class="cv-archetype arch-ats-pure">
    <header class="cv-ats-head">
      <h1>${esc(p.fullName)}</h1>
      ${p.title ? `<div class="cv-ats-title">${esc(p.title)}</div>` : ''}
      ${contactRow(p)}
    </header>
    ${all.map(s => {
      if (s.type === 'skills' || s.type === 'interests') {
        const items = String(s.content||'').split(',').map(x=>x.trim()).filter(Boolean);
        return `<section class="cv-section"><h2 class="cv-h2 cv-h2-ats">${esc(s.title)}</h2>
          <div class="cv-ats-skills-cols"><ul class="cv-dot-list">${items.map(k=>`<li>${esc(k)}</li>`).join('')}</ul></div></section>`;
      }
      return sectionBlock(s, opts);
    }).join('')}
  </div>`;
}

/* ---------- 7. Europass Strip ---------- */
function archetypeEuropass(state, d, template) {
  const { personal: p, sections } = state;
  const { main, side } = splitSections(sections, 'sidebar-left');
  const kvFields = [
    ['address', p.location], ['tel', p.phone], ['email', p.email],
    ['linkedin', p.linkedin], ['github', p.github], ['website', p.website]
  ].filter(([,v]) => v);
  return `<div class="cv-archetype arch-europass">
    <aside class="cv-europass-side">
      ${photoBlock(p, d, 'cv-europass-photo')}
      ${kvFields.map(([k,v]) => `<div class="cv-europass-kv"><div class="k">${L(k)}</div><div class="v">${esc(v)}</div></div>`).join('')}
      ${side.map(s => `<div class="cv-europass-sec"><h3>${esc(s.title)}</h3>
        ${s.type === 'skills' || s.type === 'interests'
          ? String(s.content||'').split(',').filter(Boolean).map(k=>`<div>• ${esc(k.trim())}</div>`).join('')
          : renderItems(s)}</div>`).join('')}
    </aside>
    <main class="cv-europass-main">
      <h1>${esc(p.fullName)}</h1>
      ${p.title ? `<div class="cv-europass-title">${esc(p.title)}</div>` : ''}
      ${main.map(s => sectionBlock(s, { boxed:false, skillStyle:'list' })).join('')}
    </main>
  </div>`;
}

/* ---------- 8. Banner Split ---------- */
function archetypeBannerSplit(state, d, template) {
  const { personal: p, sections } = state;
  const { main, side } = splitSections(sections, d.layout === 'single' ? 'single' : 'sidebar-left');
  return `<div class="cv-archetype arch-banner-split">
    <header class="cv-bs-banner">
      <div class="cv-bs-photo-wrap">${photoBlock(p, d, 'cv-bs-photo')}</div>
      <div class="cv-bs-text">
        <h1>${esc(p.fullName)}</h1>
        ${p.title ? `<div class="cv-bs-title">${esc(p.title)}</div>` : ''}
      </div>
    </header>
    <div class="cv-bs-cols">
      <aside class="cv-bs-side">
        <section class="cv-section"><h2 class="cv-h2">${L('contact')}</h2>
          <div class="cv-side-contact">
            ${p.phone ? `<div>📞 ${esc(p.phone)}</div>` : ''}
            ${p.email ? `<div>✉ ${esc(p.email)}</div>` : ''}
            ${p.location ? `<div>📍 ${esc(p.location)}</div>` : ''}
            ${p.linkedin ? `<div>🔗 ${esc(p.linkedin)}</div>` : ''}
            ${p.github ? `<div>💻 ${esc(p.github)}</div>` : ''}
          </div>
        </section>
        ${side.map(s => s.type === 'skills'
          ? `<section class="cv-section"><h2 class="cv-h2">${esc(s.title)}</h2>${skillsRender(s.content, 'dots')}</section>`
          : sectionBlock(s, { boxed:true })).join('')}
      </aside>
      <main class="cv-bs-main">
        ${main.map(s => sectionBlock(s, { boxed:true })).join('')}
      </main>
    </div>
  </div>`;
}

/* ---------- 9. BD Table Job-site ---------- */
function archetypeBDTable(state, d, template) {
  const { personal: p, sections } = state;
  const { all } = splitSections(sections, 'single');
  const opts = { boxed:true, skillStyle:'list', itemStyle:'table' };
  return `<div class="cv-archetype arch-bd-table">
    <header class="cv-bdt-head">
      <div>
        <h1>${esc(p.fullName)}</h1>
        ${p.title ? `<div class="cv-bdt-title">${esc(p.title)}</div>` : ''}
        ${contactRow(p)}
      </div>
      ${photoBlock(p, d)}
    </header>
    ${all.map(s => {
      if (s.type === 'education') return `<section class="cv-section"><h2 class="cv-h2 cv-h2-boxed">${esc(s.title)}</h2>${tableRender(s.items, 'education')}</section>`;
      if (s.type === 'personal') return `<section class="cv-section"><h2 class="cv-h2 cv-h2-boxed">${esc(s.title)}</h2>${tableRender(s.items, 'personal')}</section>`;
      if (s.type === 'references') return `<section class="cv-section"><h2 class="cv-h2 cv-h2-boxed">${esc(s.title)}</h2>${tableRender(s.items, 'references')}</section>`;
      return sectionBlock(s, opts);
    }).join('')}
  </div>`;
}

/* ---------- 10. Minimal Teal Student ---------- */
function archetypeMinimalTeal(state, d, template) {
  const { personal: p, sections } = state;
  const { main, side } = splitSections(sections, d.layout === 'single' ? 'single' : 'sidebar-right');
  return `<div class="cv-archetype arch-minimal-teal">
    <header class="cv-mt-head">
      ${photoBlock(p, d, 'cv-mt-photo')}
      <div>
        <h1>${esc(p.fullName)}</h1>
        ${p.title ? `<div class="cv-mt-title">${esc(p.title)}</div>` : ''}
        ${contactRow(p)}
      </div>
    </header>
    <div class="cv-mt-cols">
      <main class="cv-mt-main">
        ${main.map(s => sectionBlock(s, { boxed:false, skillStyle:'list' })).join('')}
      </main>
      <aside class="cv-mt-side">
        ${side.map(s => sectionBlock(s, { boxed:false, skillStyle:'dots' })).join('')}
      </aside>
    </div>
  </div>`;
}

/* ---------- Dispatcher ---------- */
export function renderArchetype(archetype, state, design, template) {
  LABELS = { ...DEFAULT_LABELS, ...(state.labels || {}) };
  const arch = archetype || template.archetype || 'sidebar-left';
  switch (arch) {
    case 'banner-bd':       return archetypeBannerBD(state, design, { ...template, archetype: arch });
    case 'classic-boxed':   return archetypeClassicBoxed(state, design, { ...template, archetype: arch });
    case 'sidebar-left':    return archetypeSidebarLeft(state, design, { ...template, archetype: arch });
    case 'sidebar-dark':    return archetypeSidebarLeft(state, design, { ...template, archetype: 'sidebar-dark' });
    case 'sidebar-bars':    return archetypeSidebarLeft(state, design, { ...template, archetype: 'sidebar-bars' });
    case 'sidebar-right':   return archetypeSidebarRight(state, design, { ...template, archetype: arch });
    case 'timeline':        return archetypeTimeline(state, design, { ...template, archetype: arch });
    case 'ats-pure':        return archetypeATSPure(state, design, { ...template, archetype: arch });
    case 'ats-table':       return archetypeClassicBoxed(state, design, { ...template, archetype: 'ats-table' });
    case 'europass':        return archetypeEuropass(state, design, { ...template, archetype: arch });
    case 'banner-split':    return archetypeBannerSplit(state, design, { ...template, archetype: arch });
    case 'bd-table':        return archetypeBDTable(state, design, { ...template, archetype: arch });
    case 'minimal-teal':    return archetypeMinimalTeal(state, design, { ...template, archetype: arch });
    default:                return archetypeSidebarLeft(state, design, { ...template, archetype: 'sidebar-left' });
  }
}