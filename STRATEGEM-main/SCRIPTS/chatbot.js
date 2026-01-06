document.addEventListener('DOMContentLoaded', function() {

    // function toggleContainerVisibility() {
    //     const initialContainer = document.querySelector('.initial-container');
    //     const chatContainer = document.getElementById('chat-container');
    //     if (window.innerWidth <= 768) {
    //         initialContainer.style.display = 'none';
    //         chatContainer.style.display = 'flex';
    //     } else {
    //         initialContainer.style.display = 'flex';
    //         chatContainer.style.display = 'none';
    //     }
    // }

    toggleContainerVisibility();

    window.addEventListener('resize', function() {
        toggleContainerVisibility();
    });

    const sendButton1 = document.getElementById('sendButton1');
    if (sendButton1) {
        sendButton1.addEventListener('click', function() {
            const chatContainer = document.getElementById("chat-container");
            chatContainer.style.display = "flex";
            const initialContainer = document.querySelector('.initial-container');
            initialContainer.style.display = 'none';
            chatContainer.classList.add('fade-in');
            sendMessage('initial');
            
            chatContainer.scrollIntoView({ behavior: 'smooth' });
        });

    }

    // send messages when enter is pressed in INITIAL CHATBOX DISPLAY
    const chatboxInitial = document.querySelector('.chatbox-initial');
    if (chatboxInitial) {
        chatboxInitial.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' && !event.shiftKey) { 
                event.preventDefault();
                sendMessage('initial');
                const chatContainer = document.getElementById("chat-container");
            chatContainer.style.display = "flex";
            const initialContainer = document.querySelector('.initial-container');
            initialContainer.style.display = 'none';
            }
        });
    }

    // send messages when enter is pressed in CHAT CONTAINER
    const chatbox = document.querySelector('.chatbox');
    if (chatbox) {
        chatbox.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' && !event.shiftKey) { 
                event.preventDefault();
                sendMessage('chat');
            }
        });
    }

    // send message function when button is clicked
    const sendButton = document.getElementById('sendButton');
    if (sendButton && sendButton1) {
        sendButton.addEventListener('click', function() {
            sendMessage('chat');
        });
    }

    // initial message display
    const initialMessage = document.querySelector('.chatbox-initial').value.trim();
    if (initialMessage) {
        sendMessage('initial');
    }
});

    // typing animation
function typeMessage(element, text, callback) {
    let i = 0;
    element.textContent = ''; // Clear previous text
    const typingInterval = setInterval(() => {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
        } else {
            clearInterval(typingInterval);
            if (callback) callback(); 
        }
    }, 30); 
}

function sendMessage(type) {
    const chatbox = (type === 'initial') ? document.querySelector('.chatbox-initial') : document.querySelector('.chatbox');
    const chatMessages = document.getElementById('chatMessages');
    const message = chatbox ? chatbox.value.trim() : '';

    if (message) {
        // Create a container for the user message with an image
        const userMessageContainer = document.createElement('div');
        userMessageContainer.classList.add('ahri-fr', 'reply');

        const userImage = document.createElement('img');
        userImage.src = './images/ahribot.png'; 
        userImage.alt = 'User Image';

        const userMessageText = document.createElement('p');
        userMessageText.classList.add('user-reply');
        userMessageText.textContent = message;

        // Append the image and text to the user message container
        userMessageContainer.appendChild(userImage);
        userMessageContainer.appendChild(userMessageText);
        chatMessages.appendChild(userMessageContainer);

        // Clear the chatbox after sending the message
        chatbox.value = '';
        chatbox.style.height = 'auto';

        chatMessages.scrollTop = chatMessages.scrollHeight;

       
        setTimeout(() => {
            const ahriMessageContainer = document.createElement('div');
            ahriMessageContainer.classList.add('ahri-fr');

            const ahriImage = document.createElement('img');
            ahriImage.src = '../IMAGES/ahribot.png'; 
            ahriImage.alt = 'Ahri Image';

            const ahriMessageText = document.createElement('p');
            ahriMessageText.classList.add('ahri-reply');
            
            const messageText = "The current meta in League of Legends is making a strong comeback in the top lane, with picks like Malphite and Ornn being popular due to their durability and teamfight impact. In the jungle, champions like Elise and Hecarim are favored for their ganking potential and mobility. Mid lane has seen a rise in AP assassins like Zed and Katarina, who can burst down squishy targets quickly. For ADC, marksmen like Kai'Sa and Jhin are prevalent, as they offer great damage and utility. In support, enchanters like Lulu and Janna are favored for their ability to keep carries alive.";
            
            ahriMessageContainer.appendChild(ahriImage);
            ahriMessageContainer.appendChild(ahriMessageText);
            chatMessages.appendChild(ahriMessageContainer);

            // typing animation function call
            typeMessage(ahriMessageText, messageText, () => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            });

        }, 1000); 
    } else {
        console.log("Chatbox is empty"); 
    }
}
