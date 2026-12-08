/** The latest problem with adding to cart or contacting the seller. */
const ListingMessage = ({ message }) => {
  if (!message || message.type === "success") return null;

  return (
    <div
      className={`rounded-lg border p-3 text-sm ${
        message.type === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-blue-200 bg-blue-50 text-blue-700"
      }`}
    >
      {message.text}
    </div>
  );
};

export default ListingMessage;
