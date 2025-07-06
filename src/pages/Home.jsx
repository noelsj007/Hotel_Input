import { useNavigate } from "react-router-dom";
import { Row, Col, Card } from "antd";

const cards = [
  {
    id: 1,
    title: "Hotel Management",
    description: "Manage all your hotel settings and details.",
    url: "/HotelManagement",
    color: "#F7C1A0",
    permission: "appusers.HotelManagement",
  },
  {
    id: 2,
    title: "Product Management",
    description: "Manage all your products and services.",
    url: "/ProductManagement",
    color: "#D8BFD8",
    permission: "appusers.HotelManagement",
  },
  {
    id: 3,
    title: "Tour Planning",
    description: "Plan and organize tour packages and itineraries.",
    url: "/TourPlanning",
    color: "#FFB6C1",
    permission: "appusers.HotelManagement",
  },
  {
    id: 4,
    title: "Reservation Bot",
    description: "Upload all reservation in one click",
    url: "/ReservationBot",
    color: "#A7C7E7",
    permission: "appusers.reservation_bot",
  },
  {
    id: 5,
    title: "Accounting",
    description: "Accounting system",
    url: "/Accounting",
    color: "#FADADD",
    permission: "appusers.Accounting",
  },
  {
    id: 6,
    title: "Flight Management",
    description: "Get all your flight details.",
    url: "/FlightManagement",
    color: "#A8E6CF",
    permission: "appusers.FlightApi",
  },
];

function Home() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const userPermissions = user?.user_access?.permissions || [];

  const allowedCards = cards.filter((card) =>
    userPermissions.includes(card.permission),
  );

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
                onClick={() => navigate(card.url)}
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

export default Home;
