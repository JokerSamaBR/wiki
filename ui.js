import * as DOM from './dom.js';
import { stopArticleAudio } from './audio.js';

export function showToast(message) {
    DOM.notificationToast.textContent = message;
    DOM.notificationToast.classList.add('show');
    DOM.notificationToast.classList.remove('hidden');

    setTimeout(() => {
        DOM.notificationToast.classList.remove('show');
        setTimeout(() => {
            DOM.notificationToast.classList.add('hidden');
        }, 300);
    }, 2500);
}

export function updateLoadingStatus(status) {
    DOM.loadingStatus.textContent = status;
}

export function showLoadingScreen() {
    DOM.uploadSection.classList.add('hidden');
    DOM.wikiContent.classList.add('hidden');
    DOM.wikiContent.innerHTML = '';
    DOM.loadingIndicator.classList.remove('hidden');
    DOM.appFooter.classList.add('hidden');
    DOM.saveArticleLi.classList.add('hidden');
    disableEditMode();
}

export function hideLoadingScreen() {
    DOM.loadingIndicator.classList.add('hidden');
    DOM.wikiContent.classList.remove('hidden');
    DOM.uploadSection.classList.remove('hidden');
    DOM.appFooter.classList.remove('hidden');
    if (DOM.wikiContent.innerHTML) {
        DOM.saveArticleLi.classList.remove('hidden');
    }
}

export function resetToInitialState() {
    stopArticleAudio();
    
    DOM.wikiContent.classList.add('hidden');
    DOM.wikiContent.innerHTML = '';
    DOM.loadingIndicator.classList.add('hidden');
    DOM.appFooter.classList.add('hidden');
    DOM.saveArticleLi.classList.add('hidden');

    DOM.uploadSection.classList.remove('hidden');
    
    DOM.imageUpload.value = '';
    DOM.previewImg.src = 'upload-placeholder.png';
    DOM.generateBtn.disabled = true;
    DOM.wikiTitleInput.value = '';
    DOM.referenceLinkInput.value = '';
    
    hideCommunityView();
    disableEditMode();

    window.scrollTo(0, 0);
}

export function enableEditMode() {
    if (DOM.wikiContent.innerHTML === '') return;
    DOM.wikiContent.contentEditable = true;
    DOM.wikiContent.classList.add('editable');
    DOM.editTabLi.classList.add('selected');
    DOM.readTabLi.classList.remove('selected');
    DOM.wikiContent.focus();
    showToast('Edit mode enabled. Click "Read" to save.');
}

export function disableEditMode() {
    DOM.wikiContent.contentEditable = false;
    DOM.wikiContent.classList.remove('editable');
    DOM.readTabLi.classList.add('selected');
    DOM.editTabLi.classList.remove('selected');
}

export function showCommunityView(isLoading = false) {
    DOM.appContainer.classList.add('hidden');
    DOM.communitySection.classList.remove('hidden');
    DOM.wikiHeaderTabs.classList.add('hidden');
    stopArticleAudio();

    if (isLoading) {
        DOM.communityArticlesList.innerHTML = `<div class="spinner-container"><div class="spinner"></div><p>Loading articles...</p></div>`;
    }
}

export function hideCommunityView() {
    DOM.appContainer.classList.remove('hidden');
    DOM.communitySection.classList.add('hidden');
    DOM.wikiHeaderTabs.classList.remove('hidden');
}

export function renderCommunityArticles(articles) {
    if (articles.length === 0) {
        DOM.communityArticlesList.innerHTML = `<p style="padding: 20px; text-align: center; color: #54595d;">No community articles have been shared yet.</p>`;
        return;
    }

    DOM.communityArticlesList.innerHTML = articles.map(article => `
        <div class="community-article-item" data-id="${article.id}">
            <div class="article-details">
                <div class="title">${article.title}</div>
                <div class="date">Shared on: ${new Date(article.savedAt).toLocaleString()}</div>
            </div>
            <div class="author-details">
                <img src="${article.author.avatar_url || 'https://images.websim.com/avatar/default'}" alt="Avatar for ${article.author.username}" class="author-avatar">
                <span class="author-name">@${article.author.username}</span>
            </div>
        </div>
    `).join('');
}

export function loadCommunityArticle(article) {
    hideCommunityView();
    DOM.uploadSection.classList.add('hidden');
    DOM.wikiContent.innerHTML = article.content;
    DOM.wikiContent.classList.remove('hidden');
    DOM.appFooter.classList.remove('hidden');
    DOM.saveArticleLi.classList.remove('hidden');
    window.scrollTo(0, 0);
}