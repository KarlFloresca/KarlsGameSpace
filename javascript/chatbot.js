const Chatbot = {
    config: {
        witToken: '6HGSR7QHNIOK4NNOERNZZQ7PA4SG4GM4', // Wit.ai Server Access Token
        apiVersion: '20240304'
    },

    // Fallback responses if Wit.ai doesn't understand
    fallbackResponses: {
        greeting: "Hi! I'm Karl's portfolio assistant. Ask me about his experience, skills, projects, or how to contact him!",
        default: "I'm not sure about that. You can ask me about Karl's experience, skills, projects, or contact information!",
        error: "Sorry, I'm having trouble connecting. Please try again or use the contact form."
    },

    // Pre-defined responses for common questions (backup)
    localResponses: {
        experience: "Karl has experience teaching coding and robotics across Bicol region at schools like University of Nueva Caceres, Daet Integrated School, and more. He also builds web applications using modern technologies.",
        skills: "Karl works with HTML, CSS, JavaScript, Java, Python, React, and Django. He has experience with Supabase, database design, and full-stack development.",
        projects: "Karl has built various projects including educational games, web applications, and this portfolio site! Check out the projects section above to see his work.",
        contact: "You can reach Karl through the contact form on this page, or connect via LinkedIn, Facebook, or GitHub. The social icons are in the About section!",
        education: "Karl is studying BSIT (Bachelor of Science in Information Technology) at Camarines Norte State College.",
        teaching: "Karl has taught coding and robotics at multiple schools including University of Nueva Caceres, Daet Integrated School, Naga Central School 2, and several elementary schools across Bicol region."
    },

    /**
     * Send message to Wit.ai API
     */
    async sendToWit(message) {
        try {
            const url = `https://api.wit.ai/message?v=${this.config.apiVersion}&q=${encodeURIComponent(message)}`;
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.config.witToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Wit.ai API error');
            }

            const data = await response.json();
            return this.processWitResponse(data, message);
        } catch (error) {
            console.error('Wit.ai error:', error);
            return this.getFallbackResponse(message);
        }
    },

    /**
     * Process Wit.ai response and generate answer
     */
    processWitResponse(witData, originalMessage) {
        // Check if Wit.ai detected an intent
        if (witData.intents && witData.intents.length > 0) {
            const intent = witData.intents[0].name;
            const confidence = witData.intents[0].confidence;

            // Only use Wit.ai response if confidence is high
            if (confidence > 0.7) {
                return this.getResponseForIntent(intent);
            }
        }

        // Fallback to local keyword matching
        return this.getFallbackResponse(originalMessage);
    },

    /**
     * Get response based on detected intent
     */
    getResponseForIntent(intent) {
        const responses = {
            'Ask_Experiance': { text: this.localResponses.experience, scrollTo: '#experience' },  // Note: Your spelling "Experiance"
            'Greeting': { text: this.fallbackResponses.greeting, scrollTo: null },
            'ask_contact': { text: this.localResponses.contact, scrollTo: '#About' },
            'ask_rate': { text: "My rates vary depending on the project scope and complexity. For freelance work, I offer competitive rates. Please use the contact form to discuss your specific project and I'll provide a detailed quote!", scrollTo: null },
            // Fallback mappings (in case intent names change)
            'ask_experience': { text: this.localResponses.experience, scrollTo: '#experience' },
            'ask_skills': { text: this.localResponses.skills, scrollTo: '#Skills' },
            'ask_projects': { text: this.localResponses.projects, scrollTo: '#projects' },
            'ask_education': { text: this.localResponses.education, scrollTo: '#About' },
            'ask_teaching': { text: this.localResponses.teaching, scrollTo: '.highlights-section' },
            'greeting': { text: this.fallbackResponses.greeting, scrollTo: null }
        };

        return responses[intent] || { text: this.fallbackResponses.default, scrollTo: null };
    },

    /**
     * Fallback response using keyword matching
     */
    getFallbackResponse(message) {
        const lowerMessage = message.toLowerCase();

        // Greeting
        if (lowerMessage.match(/\b(hi|hello|hey|greetings)\b/)) {
            return { text: this.fallbackResponses.greeting, scrollTo: null };
        }

        // Experience
        if (lowerMessage.match(/\b(experience|work|background|job)\b/)) {
            return { text: this.localResponses.experience, scrollTo: '#experience' };
        }

        // Skills
        if (lowerMessage.match(/\b(skills|tech|technology|languages|know|programming)\b/)) {
            return { text: this.localResponses.skills, scrollTo: '#Skills' };
        }

        // Projects
        if (lowerMessage.match(/\b(projects|portfolio|built|made|created)\b/)) {
            return { text: this.localResponses.projects, scrollTo: '#projects' };
        }

        // Contact
        if (lowerMessage.match(/\b(contact|hire|email|reach|available)\b/)) {
            return { text: this.localResponses.contact, scrollTo: '#About' };
        }

        // Education
        if (lowerMessage.match(/\b(education|school|study|college|university)\b/)) {
            return { text: this.localResponses.education, scrollTo: '#About' };
        }

        // Teaching
        if (lowerMessage.match(/\b(teach|teaching|instructor|students)\b/)) {
            return { text: this.localResponses.teaching, scrollTo: '.highlights-section' };
        }

        // Rate/Payment/Pricing
        if (lowerMessage.match(/\b(rate|rates|price|pricing|cost|charge|fee|fees|payment|pay|budget)\b/)) {
            return { text: "My rates vary depending on the project scope and complexity. For freelance work, I offer competitive rates. Please use the contact form to discuss your specific project and I'll provide a detailed quote!", scrollTo: null };
        }

        return { text: this.fallbackResponses.default, scrollTo: null };
    },

    /**
     * Main function to get chatbot response
     */
    async getResponse(message) {
        if (!message || message.trim() === '') {
            return { text: this.fallbackResponses.default, scrollTo: null };
        }

        // Try Wit.ai first, fallback to local if it fails
        return await this.sendToWit(message);
    }
};

// Export for use in HTML
if (typeof window !== 'undefined') {
    window.Chatbot = Chatbot;
}
