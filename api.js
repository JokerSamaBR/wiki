export async function generateArticleText(userContent, language) {
    const completion = await websim.chat.completions.create({
        messages: [{
            role: 'system',
            content: `You are an expert encyclopedist. Your task is to analyze the provided image and user instructions to generate a detailed, factual-sounding Wikipedia-style article about the main subject in the image. The user may provide a custom title or a reference link. Use these if provided.

IMPORTANT: Generate the article in ${language === 'pt' ? 'Brazilian Portuguese' : language === 'es' ? 'Spanish' : 'English'}.

The article should describe the subject's appearance, features, and context as seen in the image, presented in an objective, encyclopedic tone. While you can invent details to flesh out the article (like a scientific name or origin), the core of the description must be based on the visual information in the image. Avoid creating long, elaborate histories that are disconnected from the image itself.

Use [[wikilink]] syntax for important key terms within the text content to simulate internal links.

Respond directly with JSON, following this JSON schema, and no other text.

{
  "title": "string (An encyclopedic title for the subject. Use the custom title from the user prompt if one is provided)",
  "introduction": "string (A one or two paragraph introduction summarizing the subject based on the image. Use [[wikilink]] syntax.)",
  "infobox": {
    "image_prompt": "string (A prompt for a clear, centered, photorealistic image of the subject for the infobox, based on the uploaded image.)",
    "caption": "string (A short, descriptive caption for the infobox image.)",
    "data": [
      { "label": "string (e.g., 'Type', 'Origin', 'Family')", "value": "string (e.g., 'Automaton', 'Sector 7G', 'Clockwork Golems')" },
      { "label": "string", "value": "string" },
      { "label": "string", "value": "string" },
      { "label": "string", "value": "string" }
    ]
  },
  "sections": [
    {
      "heading": "string (A section heading, e.g., 'Description', 'Physical Characteristics', 'Observed Behavior')",
      "content": "string (The text content for this section, at least two paragraphs long, describing what is visible in the image. Use [[wikilink]] syntax.)",
      "image_prompt": "string (A descriptive prompt for an AI image generator to create a relevant illustration. It should show a different angle or detail of the main subject. Use varied camera-like descriptions like 'A close-up shot of...', 'A wide-angle view showing...', 'An overhead schematic of...', 'A low-angle dramatic shot of...')",
      "caption": "string (A detailed, encyclopedic caption for this section's image.)"
    },
    {
      "heading": "string", "content": "string", "image_prompt": "string", "caption": "string"
    },
    {
      "heading": "string", "content": "string", "image_prompt": "string", "caption": "string"
    }
  ],
  "see_also": ["string (A related fictional topic based on the visual theme)", "string", "string"],
  "references": [
    { "author": "string (e.g., 'Dr. Aris Thorne')", "year": "number (e.g., 2023)", "title": "string (e.g., 'A Field Guide to Post-Industrial Fauna' or the URL provided by the user)", "publication": "string (e.g., 'Institute of Unnatural History Press')" }
  ],
  "categories": ["string (e.g., 'Creatures from images')", "string (e.g., 'Fictional robotics')"]
}

Generate exactly 3 sections, 4 infobox data points, 3 'see also' items, 1 reference, and 2 categories. Make the content detailed and focused on the provided image.`
        }, {
            role: 'user',
            content: userContent,
        }, ],
        json: true,
    });

    return JSON.parse(completion.content);
}


export async function generateArticleImages(articleStructure, uploadedImageUrl) {
    const imagePromises = [];

    articleStructure.sections.forEach(section => {
        imagePromises.push(websim.imageGen({ prompt: section.image_prompt }));
    });

    const generatedImages = await Promise.all(imagePromises);

    const sectionsWithImages = articleStructure.sections.map((section, index) => ({
        ...section,
        imageUrl: generatedImages[index].url,
    }));

    return {
        ...articleStructure,
        infoboxImageUrl: uploadedImageUrl,
        sections: sectionsWithImages,
    };
}


export async function checkContentSafety(htmlContent) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';

    const completion = await websim.chat.completions.create({
        messages: [{
            role: 'system',
            content: `You are a content moderation AI. Analyze the following text for any of the following: hate speech, harassment, violence, self-harm, sexual content, nudity, personal information, or illegal activities.
Respond directly with JSON, following this JSON schema, and no other text.
{
  "is_safe": "boolean (true if the content is safe, false if it violates any policy)",
  "reason": "string (If not safe, provide a brief, user-friendly explanation of which policy was violated. If safe, this should be an empty string.)"
}`
        }, {
            role: 'user',
            content: [{
                type: 'text',
                text: textContent
            }],
        }, ],
        json: true,
    });

    return JSON.parse(completion.content);
}