import * as DOM from './dom.js';
import * as UI from './ui.js';
import * as API from './api.js';
import * as Article from './article.js';
import * as Audio from './audio.js';
import * as Community from './storage.js';

let imageDataUrl = null;
let communityArticlesCache = [];

// --- ARTICLE GENERATION ---

async function generateArticleFromImage() {
    if (!imageDataUrl) {
        UI.showToast('Please select an image first.');
        return;
    }

    const customTitle = DOM.wikiTitleInput.value.trim();
    const referenceLink = DOM.referenceLinkInput.value.trim();
    
    let userText = 'Generate a Wikipedia article based on this image.';
    if (customTitle) {
        userText += ` The title of the article should be "${customTitle}".`;
    }
    if (referenceLink) {
        userText += ` Use this URL as a reference in the article: ${referenceLink}. The reference's title should be the URL itself.`;
    }

    const userContent = [{
        type: 'text',
        text: userText
    }, {
        type: 'image_url',
        image_url: {
            url: imageDataUrl
        },
    }, ];

    await executeGeneration(userContent, imageDataUrl);
}

async function generateArticleFromText(topic) {
    const userContent = [{
        type: 'text',
        text: `Generate a Wikipedia article about the following topic: "${topic}".`
    }];
    await executeGeneration(userContent, null);
}

async function executeGeneration(userContent, uploadedImageUrl) {
    UI.showLoadingScreen();

    try {
        UI.updateLoadingStatus('Analyzing your prompt and brainstorming concepts...');
        const language = DOM.languageSelect.value;
        const articleStructure = await API.generateArticleText(userContent, language);

        UI.updateLoadingStatus('Generating illustrations for your article...');

        // If no image was uploaded (e.g., for a random article), generate one for the infobox.
        // Otherwise, use the one that was uploaded.
        const imageUrlForArticle = uploadedImageUrl || (await websim.imageGen({ prompt: articleStructure.infobox.image_prompt })).url;

        // Ensure completeArticleData has infobox for rendering even if API fails to provide it
        articleStructure.infobox = articleStructure.infobox || { data: [], caption: '' };
        
        const completeArticleData = await API.generateArticleImages(articleStructure, imageUrlForArticle);
        
        UI.updateLoadingStatus('Assembling your Wikipedia article...');
        Article.renderArticle(completeArticleData);
        Audio.setupArticleAudio(completeArticleData.introduction, language);

    } catch (error) {
        console.error('Error generating wiki:', error);
        DOM.wikiContent.innerHTML = `<p style="color: red; text-align: center;">Sorry, something went wrong while generating your article. Please try again.</p>`;
    } finally {
        UI.hideLoadingScreen();
    }
}

async function saveCurrentArticle() {
    const articleHtml = DOM.wikiContent.innerHTML;
    const titleElement = DOM.wikiContent.querySelector('#firstHeading');
    const title = titleElement ? titleElement.textContent : 'Untitled Article';

    UI.showToast('Checking content safety...');

    try {
        const safetyResult = await API.checkContentSafety(articleHtml);
        if (safetyResult.is_safe) {
            Storage.saveArticle(title, articleHtml);
            UI.showToast('Article saved to Community!');
        } else {
            UI.showToast(`Save failed: ${safetyResult.reason}`);
        }
    } catch (error) {
        console.error('Error checking content safety:', error);
        UI.showToast('Could not check content safety. Please try again.');
    }
}

async function shareCurrentArticle() {
    const articleHtml = DOM.wikiContent.innerHTML;
    const titleElement = DOM.wikiContent.querySelector('#firstHeading');
    const title = titleElement ? titleElement.textContent : 'Untitled Article';

    UI.showToast('Checking content safety...');

    try {
        const safetyResult = await API.checkContentSafety(articleHtml);
        if (safetyResult.is_safe) {
            UI.showToast('Sharing article with the community...');
            const success = await Community.shareArticle(title, articleHtml);
            if (success) {
                UI.showToast('Article shared successfully!');
            } else {
                UI.showToast('Failed to share article. Please try again.');
            }
        } else {
            UI.showToast(`Share failed: ${safetyResult.reason}`);
        }
    } catch (error) {
        console.error('Error checking content safety:', error);
        UI.showToast('Could not check content safety. Please try again.');
    }
}

// --- EVENT LISTENERS ---

// Listener for file input
DOM.imageUpload.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imageDataUrl = e.target.result;
            DOM.previewImg.src = imageDataUrl;
            DOM.generateBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }
});

// Listener for generate button
DOM.generateBtn.addEventListener('click', () => generateArticleFromImage());

// Listener for save button
DOM.saveArticleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    shareCurrentArticle();
});

// Listener for dynamically created elements within the article
DOM.wikiContent.addEventListener('click', (e) => {
    const wikiLink = e.target.closest('.wiki-link');
    const editLink = e.target.closest('.edit-section-link');
    const playBtn = e.target.closest('#play-pause-btn');
    
    if (wikiLink) {
        e.preventDefault();
        const topic = wikiLink.textContent;
        window.scrollTo(0, 0);
        generateArticleFromText(topic);
    } else if (editLink) {
        e.preventDefault();
        UI.enableEditMode();
    } else if (playBtn) {
        e.preventDefault();
        Audio.toggleArticleAudio();
    }
});

// Sidebar Link Listeners
DOM.mainPageLink.addEventListener('click', (e) => {
    e.preventDefault();
    imageDataUrl = null;
    UI.resetToInitialState();
});

DOM.contentsLink.addEventListener('click', (e) => {
    e.preventDefault();
    const tocElement = document.getElementById('toc');
    if (tocElement) {
        tocElement.scrollIntoView({ behavior: 'smooth' });
    } else {
        UI.showToast('Article contents are not available.');
    }
});

DOM.randomArticleLink.addEventListener('click', (e) => {
    e.preventDefault();
    const randomTopics = [
        "A bioluminescent mushroom forest",
        "A clockwork city powered by steam",
        "The mythical creature 'Gryphon'",
        "An abandoned space station orbiting a red giant",
        "A futuristic desert marketplace",
        "The lost underwater city of Atlantis",
        "A sentient crystal mountain",
        "An elegant elven airship",
        "A cybernetically enhanced owl",
        "A magical library where books fly"
    ];
    const topic = randomTopics[Math.floor(Math.random() * randomTopics.length)];
    window.scrollTo(0, 0);
    generateArticleFromText(topic);
    UI.showToast(`Generating an article about: ${topic}`);
});

DOM.communityArticlesLink.addEventListener('click', async (e) => {
    e.preventDefault();
    UI.showCommunityView(true);
    communityArticlesCache = await Community.getCommunityArticles();
    UI.renderCommunityArticles(communityArticlesCache);
});

// Community article list listener
DOM.communityArticlesList.addEventListener('click', (e) => {
    e.preventDefault();
    const articleLink = e.target.closest('.community-article-item');
    if (articleLink) {
        const articleId = articleLink.dataset.id;
        const article = communityArticlesCache.find(a => a.id === articleId);
        if (article) {
            UI.loadCommunityArticle(article);
        }
    }
});

// Edit Mode Toggle
DOM.editTab.addEventListener('click', (e) => {
    e.preventDefault();
    UI.enableEditMode();
});

DOM.readTab.addEventListener('click', (e) => {
    e.preventDefault();
    UI.disableEditMode();
});

// Demo link notifications
document.querySelectorAll('.demo-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        UI.showToast('This is a cosmetic UI element.');
    });
});

// Music Control Listener
DOM.musicControl.addEventListener('click', () => {
    Audio.toggleBackgroundMusic();
});