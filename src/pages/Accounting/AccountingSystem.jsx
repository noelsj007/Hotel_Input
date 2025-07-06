import { useNavigate } from "react-router-dom";
import { Row, Col, Card } from "antd";

const cards = [
  {
    id: 1,
    title: "Standard Invoice",
    description: "Manage Credit Invoice",
    color: "#FADADD", // Pastel Pink
    permission: "appusers.StandardInvoiceSystem",
  },
  {
    id: 2,
    title: "Cash System",
    description: "Manage the Cash Invoice",
    url: "/Accounting/CashSystem",
    color: "#B5EAD7", // Pastel Green
    permission: "appusers.CashSystem",
  },
  {
    id: 3,
    title: "Credit & Debit Note",
    description: "Manage the Credit & Debit note",
    url: "/Accounting/CreditDebitNote",
    color: "#B0D6E8", // Pastel Blue
    permission: "appusers.CreditDebitNoteSystem",
  },
];

function AccountingSytem() {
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
                <Card.Meta
                  title={
                    <div
                      style={{
                        whiteSpace: "normal",
                        wordWrap: "break-word",
                        fontWeight: "bold",
                      }}
                    >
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

export default AccountingSytem;
