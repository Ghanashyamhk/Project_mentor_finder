const socket = io("http://localhost:5000", {
  auth: {
    token: localStorage.getItem("token")
  }
});

socket.on("connect", () => {
  console.log(" Frontend socket connected:", socket.id);
});

socket.on("connect_error", (err) => {
  console.error(" Socket error:", err.message);
});

export default socket;