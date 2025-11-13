document.addEventListener('DOMContentLoaded', () => {
    const chatbotToggler = document.querySelector(".chatbot-toggler");
    const closeBtn = document.querySelector(".close-btn");
    const chatbox = document.querySelector(".chatbox");
    const chatInput = document.querySelector(".chat-input textarea");
    const sendChatBtn = document.querySelector(".chat-input span");

    // variable for storing chat history
    let chatHistory = [];


    const createChatLi = (message, className) => {
        const chatLi = document.createElement("li");
        chatLi.classList.add("chat", className);
        let chatContent = className === "outgoing" 
            ? `<p></p>` 
            : `<span class="material-symbols-outlined">smart_toy</span><p></p>`;
        chatLi.innerHTML = chatContent;
        chatLi.querySelector("p").textContent = message;
        return chatLi;
    }

    // connect to server
    const generateResponse = (incomingChatLi) => {
        const API_URL = "/chatbot";
        const messageElement = incomingChatLi.querySelector("p");


        const requestOptions = {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: chatHistory[chatHistory.length - 1].content, // last user message
                chat_history: chatHistory.slice(0, -1) // all previous message history
            })
        };


        fetch(API_URL, requestOptions)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                // update messageElement content with received response
                if (data.response) {
                    messageElement.textContent = data.response;
                    
                    chatHistory.push({
                        role: "assistant",
                        content: data.response
                    });
                } else {
                    messageElement.textContent = "Sorry, could not get a response.";
                    messageElement.classList.add("error");
                }
            })
            .catch(error => {
                console.error("Error communicating with chatbot:", error);
                messageElement.textContent = "Sorry, an error occurred. Please try again.";
                messageElement.classList.add("error");
            })
            .finally(() => {
                chatbox.scrollTo(0, chatbox.scrollHeight);
            });
    }

    const handleChat = () => {
        const userMessage = chatInput.value.trim();
        
        if (!userMessage) return;

        chatInput.value = "";
        chatInput.style.height = `auto`;

        chatbox.appendChild(createChatLi(userMessage, "outgoing"));
        chatbox.scrollTo(0, chatbox.scrollHeight);
        
        chatHistory.push({
            role: "user",
            content: userMessage
        });
        
        setTimeout(() => {
            const incomingChatLi = createChatLi("Thinking...", "incoming");
            chatbox.appendChild(incomingChatLi);
            chatbox.scrollTo(0, chatbox.scrollHeight);
            generateResponse(incomingChatLi);
        }, 600);
    }

    chatInput.addEventListener("input", () => {
        chatInput.style.height = `auto`;
        chatInput.style.height = `${chatInput.scrollHeight}px`;
    });

    chatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
            e.preventDefault();
            handleChat();
        }
    });

    sendChatBtn.addEventListener("click", handleChat);
    closeBtn.addEventListener("click", () => document.body.classList.remove("show-chatbot"));
    chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));
});