/*import { useMemo, useState } from "react";
import { chats as sampleChats } from "./mockdatas/chartData.jsx";

function initials(name) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function Avatar({ chat, large = false }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <span className={`avatar ${large ? "avatar-large" : ""}`}>
      {!imageFailed && (
        <img
          src={chat.userPic}
          alt={chat.userName}
          onError={() => setImageFailed(true)}
        />
      )}
      {imageFailed && <span>{initials(chat.userName)}</span>}
      {chat.isOnline && <i className="online-dot" />}
    </span>
  );
}

export default function App() {
  const [chatList, setChatList] = useState(sampleChats);
  const [selectedId, setSelectedId] = useState(sampleChats[0]?.userId);
  const [mobileConversationOpen, setMobileConversationOpen] = useState(false);
  const [chatFilter, setChatFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [messageText, setMessageText] = useState("");
  const [sentMessages, setSentMessages] = useState({});

  const selectedChat = chatList.find((chat) => chat.userId === selectedId);
  const visibleChats = useMemo(
    () =>
      chatList.filter((chat) =>
        (chatFilter === "all" || chat.unreadCount > 0) &&
        `${chat.userName} ${chat.lastMessage}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [chatList, search, chatFilter],
  );

  function selectChat(chat) {
    setSelectedId(chat.userId);
    setMobileConversationOpen(true);
    setMessageText("");
    setChatList((current) =>
      current.map((item) =>
        item.userId === chat.userId ? { ...item, unreadCount: 0 } : item,
      ),
    );
  }

  function sendMessage(event) {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || !selectedChat) return;

    setSentMessages((current) => ({
      ...current,
      [selectedChat.userId]: [
        ...(current[selectedChat.userId] || []),
        { id: Date.now(), text },
      ],
    }));
    setChatList((current) =>
      current.map((chat) =>
        chat.userId === selectedChat.userId
          ? { ...chat, lastMessage: text, time: "Now", read: true }
          : chat,
      ),
    );
    setMessageText("");
  }

  return (
    <main className="whatsapp-page">
      <header className="wa-topbar">
        <a className="wa-brand" href="#chats" aria-label="WhatsApp home">
          <span className="wa-brand-icon">◔</span>
          <span>WhatsApp</span>
        </a>
        <div className="wa-top-actions">
          <button type="button" aria-label="Communities">▦</button>
          <button type="button" aria-label="Status">◌</button>
          <button type="button" aria-label="More options">⋮</button>
        </div>
      </header>

      <div className={`wa-workspace ${mobileConversationOpen ? "show-conversation" : ""}`}>
        <section className="chat-sidebar" id="chats">
          <div className="chat-sidebar-heading">
            <h1>Chats</h1>
            <div>
              <button type="button" aria-label="New chat">▣</button>
              <button type="button" aria-label="More chat options">⋮</button>
            </div>
          </div>

          <label className="chat-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search or start a new chat"
              aria-label="Search chats"
            />
          </label>

          <div className="chat-tabs">
            <button className={chatFilter === "all" ? "selected" : ""} type="button" onClick={() => setChatFilter("all")}>All</button>
            <button className={chatFilter === "unread" ? "selected" : ""} type="button" onClick={() => setChatFilter("unread")}>Unread</button>
          </div>

          <div className="chat-list">
            {visibleChats.map((chat) => (
              <button
                key={chat.userId}
                className={`chat-row ${selectedId === chat.userId ? "active" : ""}`}
                onClick={() => selectChat(chat)}
                type="button"
              >
                <Avatar chat={chat} />
                <span className="chat-row-content">
                  <span className="chat-row-title">
                    <strong>{chat.userName}</strong>
                    <time className={chat.unreadCount ? "unread-time" : ""}>
                      {chat.time}
                    </time>
                  </span>
                  <span className="chat-row-preview">
                    <span className="preview-message">
                      {chat.read && <i className="read-check">✓✓</i>}
                      {chat.lastMessage}
                    </span>
                    {chat.unreadCount > 0 && (
                      <span className="unread-badge">{chat.unreadCount}</span>
                    )}
                  </span>
                </span>
              </button>
            ))}
            {!visibleChats.length && (
              <div className="no-chats">No chats match your search.</div>
            )}
          </div>
        </section>

        {selectedChat ? (
          <section className="conversation">
            <header className="conversation-header">
              <button
                className="mobile-back"
                type="button"
                onClick={() => setMobileConversationOpen(false)}
                aria-label="Back to chats"
              >
                ‹
              </button>
              <Avatar chat={selectedChat} />
              <div className="conversation-person">
                <strong>{selectedChat.userName}</strong>
                <span>{selectedChat.isOnline ? "online" : "last seen recently"}</span>
              </div>
              <div className="conversation-actions">
                <button type="button" aria-label="Search in conversation">⌕</button>
                <button type="button" aria-label="More conversation options">⋮</button>
              </div>
            </header>

            <div className="conversation-body">
              <div className="date-divider"><span>{selectedChat.time}</span></div>
              <div className="message-line">
                <div className="message-bubble incoming">
                  <p>{selectedChat.lastMessage}</p>
                  <time>{selectedChat.time}</time>
                </div>
              </div>
              {(sentMessages[selectedChat.userId] || []).map((message) => (
                <div className="message-line outgoing-line" key={message.id}>
                  <div className="message-bubble outgoing">
                    <p>{message.text}</p>
                    <time>Now <i>✓✓</i></time>
                  </div>
                </div>
              ))}
              <div className="conversation-hint">
                🔒 Messages are shown here in a private conversation.
              </div>
            </div>

            <form className="message-composer" onSubmit={sendMessage}>
              <button type="button" aria-label="Add emoji">☺</button>
              <button type="button" aria-label="Attach a file">＋</button>
              <input
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Type a message"
                aria-label="Type a message"
              />
              <button className="send-button" type="submit" aria-label="Send message">
                ➤
              </button>
            </form>
          </section>
        ) : (
          <section className="conversation welcome-panel">
            <div className="welcome-content">
              <div className="welcome-mark">◔</div>
              <h2>WhatsApp for Web</h2>
              <p>Select a chat to view the conversation.</p>
              <span>End-to-end encrypted</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
} */


import { useState } from "react";
import { chats as sampleChats } from "./mockdatas/chartData.jsx";

// Get user initials
function getInitials(name) {
  const words = name.split(" ");
  let result = "";

  for (let i = 0; i < words.length && i < 2; i++) {
    result = result + words[i][0];
  }

  return result.toUpperCase();
}

// Avatar component
function Avatar({ chat, large = false }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <span className={`avatar ${large ? "avatar-large" : ""}`}>
      {!imageFailed ? (
        <img
          src={chat.userPic}
          alt={chat.userName}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>{getInitials(chat.userName)}</span>
      )}

      {chat.isOnline && <i className="online-dot" />}
    </span>
  );
}

// Main App component
export default function App() {
  const [chatList, setChatList] = useState(sampleChats);
  const [selectedId, setSelectedId] = useState(sampleChats[0]?.userId);
  const [mobileConversationOpen, setMobileConversationOpen] = useState(false);

  const [chatFilter, setChatFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [messageText, setMessageText] = useState("");
  const [sentMessages, setSentMessages] = useState({});

  // Find selected chat
  let selectedChat = null;

  for (let i = 0; i < chatList.length; i++) {
    if (chatList[i].userId === selectedId) {
      selectedChat = chatList[i];
      break;
    }
  }

  // Filter chats
  let visibleChats = [];

  for (let i = 0; i < chatList.length; i++) {
    const chat = chatList[i];

    const matchesFilter =
      chatFilter === "all" || chat.unreadCount > 0;

    const matchesSearch =
      (chat.userName + " " + chat.lastMessage)
        .toLowerCase()
        .includes(search.toLowerCase());

    if (matchesFilter && matchesSearch) {
      visibleChats.push(chat);
    }
  }

  // Select a chat
  function selectChat(chat) {
    setSelectedId(chat.userId);
    setMobileConversationOpen(true);
    setMessageText("");

    const updatedChats = chatList.map((item) => {
      if (item.userId === chat.userId) {
        return { ...item, unreadCount: 0 };
      }

      return item;
    });

    setChatList(updatedChats);
  }

  // Send a message
  function sendMessage(event) {
    event.preventDefault();

    const text = messageText.trim();

    if (text === "" || !selectedChat) {
      return;
    }

    const userId = selectedChat.userId;

    // Add message to sent messages
    const oldMessages = sentMessages[userId] || [];

    const newMessage = {
      id: Date.now(),
      text: text,
    };

    setSentMessages({
      ...sentMessages,
      [userId]: [...oldMessages, newMessage],
    });

    // Update chat list
    const updatedChats = chatList.map((chat) => {
      if (chat.userId === userId) {
        return {
          ...chat,
          lastMessage: text,
          time: "Now",
          read: true,
        };
      }

      return chat;
    });

    setChatList(updatedChats);

    // Clear input
    setMessageText("");
  }

  return (
    <main className="whatsapp-page">

      {/* Top Header */}
      <header className="wa-topbar">
        <a className="wa-brand" href="#chats" aria-label="WhatsApp home">
          <span className="wa-brand-icon">◔</span>
          <span>WhatsApp</span>
        </a>

        <div className="wa-top-actions">
          <button type="button" aria-label="Communities">▦</button>
          <button type="button" aria-label="Status">◌</button>
          <button type="button" aria-label="More options">⋮</button>
        </div>
      </header>

      <div
        className={`wa-workspace ${
          mobileConversationOpen ? "show-conversation" : ""
        }`}
      >

        {/* Chat Sidebar */}
        <section className="chat-sidebar" id="chats">

          <div className="chat-sidebar-heading">
            <h1>Chats</h1>

            <div>
              <button type="button" aria-label="New chat">▣</button>
              <button type="button" aria-label="More chat options">⋮</button>
            </div>
          </div>

          {/* Search */}
          <label className="chat-search">
            <span>⌕</span>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search or start a new chat"
              aria-label="Search chats"
            />
          </label>

          {/* Chat Filters */}
          <div className="chat-tabs">

            <button
              className={chatFilter === "all" ? "selected" : ""}
              type="button"
              onClick={() => setChatFilter("all")}
            >
              All
            </button>

            <button
              className={chatFilter === "unread" ? "selected" : ""}
              type="button"
              onClick={() => setChatFilter("unread")}
            >
              Unread
            </button>

          </div>

          {/* Chat List */}
          <div className="chat-list">

            {visibleChats.map((chat) => (
              <button
                key={chat.userId}
                className={`chat-row ${
                  selectedId === chat.userId ? "active" : ""
                }`}
                onClick={() => selectChat(chat)}
                type="button"
              >

                <Avatar chat={chat} />

                <span className="chat-row-content">

                  <span className="chat-row-title">
                    <strong>{chat.userName}</strong>

                    <time className={chat.unreadCount > 0 ? "unread-time" : ""}>
                      {chat.time}
                    </time>
                  </span>

                  <span className="chat-row-preview">

                    <span className="preview-message">
                      {chat.read && (
                        <i className="read-check">✓✓</i>
                      )}

                      {chat.lastMessage}
                    </span>

                    {chat.unreadCount > 0 && (
                      <span className="unread-badge">
                        {chat.unreadCount}
                      </span>
                    )}

                  </span>

                </span>

              </button>
            ))}

            {visibleChats.length === 0 && (
              <div className="no-chats">
                No chats match your search.
              </div>
            )}

          </div>

        </section>

        {/* Conversation */}
        {selectedChat ? (

          <section className="conversation">

            {/* Conversation Header */}
            <header className="conversation-header">

              <button
                className="mobile-back"
                type="button"
                onClick={() => setMobileConversationOpen(false)}
                aria-label="Back to chats"
              >
                ‹
              </button>

              <Avatar chat={selectedChat} />

              <div className="conversation-person">
                <strong>{selectedChat.userName}</strong>

                <span>
                  {selectedChat.isOnline
                    ? "online"
                    : "last seen recently"}
                </span>
              </div>

              <div className="conversation-actions">
                <button type="button" aria-label="Search in conversation">
                  ⌕
                </button>

                <button type="button" aria-label="More conversation options">
                  ⋮
                </button>
              </div>

            </header>

            {/* Messages */}
            <div className="conversation-body">

              <div className="date-divider">
                <span>{selectedChat.time}</span>
              </div>

              {/* Incoming Message */}
              <div className="message-line">
                <div className="message-bubble incoming">
                  <p>{selectedChat.lastMessage}</p>
                  <time>{selectedChat.time}</time>
                </div>
              </div>

              {/* Outgoing Messages */}
              {(sentMessages[selectedChat.userId] || []).map((message) => (
                <div
                  className="message-line outgoing-line"
                  key={message.id}
                >
                  <div className="message-bubble outgoing">
                    <p>{message.text}</p>
                    <time>
                      Now <i>✓✓</i>
                    </time>
                  </div>
                </div>
              ))}

              <div className="conversation-hint">
                🔒 Messages are shown here in a private conversation.
              </div>

            </div>

            {/* Message Input */}
            <form className="message-composer" onSubmit={sendMessage}>

              <button type="button" aria-label="Add emoji">
                ☺
              </button>

              <button type="button" aria-label="Attach a file">
                ＋
              </button>

              <input
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Type a message"
                aria-label="Type a message"
              />

              <button
                className="send-button"
                type="submit"
                aria-label="Send message"
              >
                ➤
              </button>

            </form>

          </section>

        ) : (

          /* Welcome Screen */
          <section className="conversation welcome-panel">

            <div className="welcome-content">
              <div className="welcome-mark">◔</div>

              <h2>WhatsApp for Web</h2>

              <p>Select a chat to view the conversation.</p>

              <span>End-to-end encrypted</span>
            </div>

          </section>

        )}

      </div>
    </main>
  );
}

