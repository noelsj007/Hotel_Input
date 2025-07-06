import { useNavigate } from "react-router-dom";
import { Row, Col, Card } from "antd";

const cards = [ 
  {
    id: 1,
    title: "Template Market/Agencies",
    description: "Manage market groups and agency associations.",
    url: "/HotelManagement/Admin/Template",
    color: "#FADADD", // Pastel Pink
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 2,
    title: "Meal Plan",
    description: "Configure and manage all meal plans.",
    color: "#B5EAD7", // Pastel Green
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 3,
    title: "Hotel Tag",
    description: "Manage tags and labels for hotel classification.",
    color: "#B0D6E8", // Pastel Blue
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 4,
    title: "Hotel Location",
    description: "Maintain and update hotel location information.",
    color: "#FFF5BA", // Pastel Yellow
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 5,
    title: "Hotel Occupancies",
    description: "Manage hotel occupancy settings and availability.",
    color: "#F7C1A0", // Pastel Peach
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 6,
    title: "Mandatory Category",
    description: "Configure mandatory categories.",
    color: "#CBAACB", // Lavender
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 7,
    title: "Room Category",
    description: "Manage the classification of Room",
    color: "#E0BBE4", // Pastel Lilac
    permission: "appusers.HotelManagementAdmin"
  },
  {
    id: 8,
    title: "Offer Category",
    description: "Manage categories for special offers.",
    color: "#AED9E0", // Pastel Aqua
    permission: "appusers.HotelManagementAdmin"
  }
];



function HotelAdmin() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const userPermissions = user?.user_access?.permissions || [];

  const allowedCards = cards.filter(card =>
    userPermissions.includes(card.permission)
  );

  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: "2rem" }}>
      <div style={{ maxWidth: "1200px", width: "100%" }}>
        <Row gutter={[16, 16]} justify="center" align="middle">
          {allowedCards.map(card => (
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
                  justifyContent: "center"
                }}
              >
                <Card.Meta
                  title={
                    <div style={{ whiteSpace: "normal", wordWrap: "break-word", fontWeight: "bold" }}>
                      {card.title}
                    </div>
                  }
                  description={card.description}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
}

export default HotelAdmin;
