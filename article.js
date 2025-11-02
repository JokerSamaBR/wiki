function processWikiLinks(text) {
    return text.replace(/\[\[(.*?)\]\]/g, '<a href="#" class="wiki-link">$1</a>');
}

export function renderArticle(data) {
    // --- Hatnote ---
    const hatnoteHtml = data.hatnote ? `<div class="hatnote">${processWikiLinks(data.hatnote)}</div>` : '';
    
    // --- Audio Player ---
    const audioPlayerHtml = `
        <div id="audio-player-container">
            <button id="play-pause-btn" disabled>
                <iconify-icon icon="ic:round-play-arrow" width="24" height="24"></iconify-icon>
            </button>
            <span class="audio-text">Listen to this article</span>
        </div>
    `;

    // --- Infobox ---
    let infoboxHtml = data.infobox ? `
        <div class="infobox">
            <div class="infobox-title">${data.title}</div>
            <div class="infobox-image">
                <img src="${data.infoboxImageUrl}" alt="${data.infobox.caption}">
                <div class="infobox-caption">${data.infobox.caption}</div>
            </div>
            <table class="infobox-data">
                ${data.infobox.data.map(item => `
                    <tr>
                        <th>${item.label}</th>
                        <td>${processWikiLinks(item.value)}</td>
                    </tr>
                `).join('')}
            </table>
        </div>
    ` : '';

    // --- Table of Contents ---
    let tocHtml = data.sections && data.sections.length > 0 ? `
        <div id="toc">
            <p class="toc-title">Contents</p>
            <ul>
                ${data.sections.map((section, index) => `
                    <li><a href="#section-${index+1}"><span>${index+1}</span> ${section.heading}</a></li>
                `).join('')}
                 <li><a href="#section-see-also"><span>${data.sections.length + 1}</span> See also</a></li>
                 <li><a href="#section-references"><span>${data.sections.length + 2}</span> References</a></li>
            </ul>
        </div>
    ` : '';

    // --- Main Body ---
    let bodyHtml = hatnoteHtml;
    bodyHtml += `<h1 id="firstHeading">${data.title}</h1>`;
    bodyHtml += `<p id="siteSub">From Wikipedia, the free encyclopedia</p>`;
    bodyHtml += audioPlayerHtml;
    bodyHtml += `<p>${processWikiLinks(data.introduction.replace(/\n/g, '</p><p>'))}</p>`;
    bodyHtml += tocHtml;

    if (data.sections) {
        data.sections.forEach((section, index) => {
            bodyHtml += `<h2 id="section-${index+1}"><span class="mw-headline">${section.heading}</span><span class="mw-editsection"><span class="mw-editsection-bracket">[</span><a href="#" class="edit-section-link">edit</a><span class="mw-editsection-bracket">]</span></span></h2>`;
            bodyHtml += `
                <div class="wiki-image-container">
                    <img src="${section.imageUrl}" alt="${section.caption}">
                    <figcaption>${processWikiLinks(section.caption)}</figcaption>
                </div>
            `;
            bodyHtml += `<p>${processWikiLinks(section.content.replace(/\n/g, '</p><p>'))}</p>`;
        });
    }

    // --- See Also ---
    if (data.see_also && data.see_also.length > 0) {
        bodyHtml += `<h2 id="section-see-also"><span class="mw-headline">See also</span></h2><ul>`;
        data.see_also.forEach(item => {
            bodyHtml += `<li>${processWikiLinks('[[' + item + ']]')}</li>`;
        });
        bodyHtml += `</ul>`;
    }

    // --- Portal ---
    const portalHtml = data.portal ? `
        <div class="portal-box-container">
            <div class="portal-box">
                <div class="portal-image">
                    <iconify-icon icon="ic:round-travel-explore" width="32" height="32"></iconify-icon>
                </div>
                <div class="portal-text">
                    <b>${data.portal} portal</b>
                </div>
            </div>
        </div>
    ` : '';
    bodyHtml += portalHtml;

    // --- References ---
    if (data.references && data.references.length > 0) {
        bodyHtml += `<h2 id="section-references"><span class="mw-headline">References</span></h2><ol class="references">`;
        data.references.forEach(ref => {
            bodyHtml += `<li><b>^</b> ${ref.author} (${ref.year}). <i>${ref.title}</i>. ${ref.publication}.</li>`;
        });
        bodyHtml += `</ol>`;
    }
    
    // --- Categories ---
    let categoriesHtml = data.categories && data.categories.length > 0 ? `
        <div id="catlinks">
            Categories:
            <ul>
                ${data.categories.map(cat => `<li><a href="#" class="wiki-link">${cat}</a></li>`).join('')}
            </ul>
        </div>
    ` : '';
    
    const wikiContent = document.getElementById('wiki-content');
    wikiContent.innerHTML = infoboxHtml + bodyHtml + categoriesHtml;
}