import { useNavigate, useLocation } from "react-router-dom";
import { Row, Col, Card } from "antd";

const cards = [
  {
    id: 1,
    title: "Hotel Content",
    description: "Manage all the content of this hotel.",
    url: "/HotelManagement/Content/HotelContent",
    color: "#FED7E2",
    permission: "appusers.HotelManagement",
  },
  {
    id: 2,
    title: "Room Management",
    description: "Manage all the rooms of this hotel.",
    url: "/HotelManagement/Content/RoomManagement",
    color: "#D0E7B6",
    permission: "appusers.HotelManagement",
  },
  {
    id: 3,
    title: "Hotel Amenities",
    description: "Manage all the amenities of this hotel.",
    url: "/HotelManagement/Content/HotelAmenities",
    color: "#E9D8FD",
    permission: "appusers.HotelManagement",
  },
];

function Content() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const userPermissions = user?.user_access?.permissions || [];

  const allowedCards = cards.filter((card) =>
    userPermissions.includes(card.permission)
  );

  // Get Hotel ID from current location
  const getHotelId = () => {
    // Try to get HotelId from URL params first
    const urlParams = new URLSearchParams(location.search);
    const hotelIdFromUrl = urlParams.get("HotelId");

    // Try to get from location state
    const hotelIdFromState =
      location.state?.HotelId || location.state?.hotel?.HotelId;

    return hotelIdFromUrl || hotelIdFromState;
  };

  // Get hotel name for display
  const getHotelName = () => {
    return location.state?.hotel?.HotelName || location.state?.hotelName || "";
  };

  const handleCardClick = (card) => {
    const hotelId = getHotelId();
    const hotelName = getHotelName();

    if (hotelId) {
      // Navigate with Hotel ID in URL and state
      navigate(`${card.url}?HotelId=${hotelId}`, {
        state: {
          HotelId: hotelId,
          hotel: {
            HotelId: hotelId,
            HotelName: hotelName,
          },
        },
      });
    } else {
      // Navigate without Hotel ID (for development/testing)
      console.warn("No Hotel ID found - navigating without Hotel ID");
      navigate(card.url);
    }
  };

  return (
    <div
      style={{ display: "flex", justifyContent: "center", marginTop: "2rem" }}
    >
      <div style={{ maxWidth: "1200px", width: "100%" }}>
        <Row gutter={[16, 16]} justify="center" align="middle">
          {allowedCards.map((card) => (
            <Col key={card.id}>
              <Card
                hoverable
                onClick={() => handleCardClick(card)}
                style={{
                  width: 240,
                  height: 240,
                  backgroundColor: card.color,
                  borderRadius: "16px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Card.Meta title={card.title} description={card.description} />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
}

export default Content;
