import { useNavigate } from "react-router-dom";
import { Row, Col, Card } from "antd";

const cards = [
  {
    id: 1,
    title: "Rates",
    description: "Create and manage hotel rates and pricing.",
    url: "/Rates",
    color: "#F7C1A0",
    permission: "appusers.HotelManagement",
  },
  {
    id: 2,
    title: "Age Policy",
    description: "Define and apply age-based pricing rules.",
    url: "/AgePolicy",
    color: "#A7C7E7",
    permission: "appusers.HotelManagement",
  },
  {
    id: 3,
    title: "Sharing Supplement",
    description: "Set rules for sharing supplements in room rates.",
    url: "/SharingSupplement",
    color: "#FADADD",
    permission: "appusers.HotelManagement",
  },
  {
    id: 4,
    title: "Meal Supplement",
    description: "Configure additional charges for meals.",
    url: "/MealSupplement",
    color: "#A8E6CF",
    permission: "appusers.HotelManagement",
  },
  {
    id: 5,
    title: "Offers",
    description: "Create and manage promotional offers.",
    url: "/MealSupplement",
    color: "#F7C1A0",
    permission: "appusers.HotelManagement",
  },
  {
    id: 6,
    title: "Compulsory Supplement",
    description: "Manage mandatory additional charges.",
    url: "/CompulsorySupplement",
    color: "#CBAACB",
    permission: "appusers.HotelManagement",
  },
  {
    id: 7,
    title: "Cancellation Policy",
    description: "Set rules and conditions for cancellations.",
    url: "/CancellationPolicy",
    color: "#E0BBE4",
    permission: "appusers.HotelManagement",
  },
];

function Home() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const userPermissions = user?.user_access?.permissions || [];

  const allowedCards = cards.filter((card) =>
    userPermissions.includes(card.permission)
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
