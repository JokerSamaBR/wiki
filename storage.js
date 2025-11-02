export async function getCommunityArticles() {
    try {
        const project = await websim.getCurrentProject();
        if (!project) {
            console.error("Could not get current project.");
            return [];
        }
        
        const response = await fetch(`/api/v1/projects/${project.id}/comments`);
        if (!response.ok) {
            console.error("Failed to fetch comments:", response.statusText);
            return [];
        }

        const body = await response.json();
        // Assuming the list of comments is in a 'data' property
        const comments = body.data || [];
        
        const articles = comments
            .map(comment => {
                try {
                    const data = JSON.parse(comment.content);
                    if (data.type === 'wiki-article') {
                        return {
                            id: comment.id,
                            title: data.title,
                            content: data.content,
                            savedAt: comment.created_at,
                            author: comment.user,
                        };
                    }
                } catch (e) {
                    // Ignore comments with non-JSON or malformed content
                }
                return null;
            })
            .filter(Boolean);

        return articles; // API likely returns newest first
    } catch (error) {
        console.error("Error fetching community articles:", error);
        return [];
    }
}

export async function shareArticle(title, content) {
    const articleData = {
        type: 'wiki-article', // Custom type to identify our articles
        title,
        content,
    };

    try {
        const result = await websim.postComment({ content: JSON.stringify(articleData) });
        
        if (result && result.error) {
            console.error("Failed to share article:", result.error);
            return false;
        }
        return true;
    } catch (error) {
        console.error("Exception when sharing article:", error);
        return false;
    }
}