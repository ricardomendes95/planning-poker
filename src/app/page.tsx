"use client";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function Home() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      <Navbar />

      <Container
        component="main"
        maxWidth="md"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          py: 8,
        }}
      >
        <Typography variant="h1" component="h1" gutterBottom>
          Planning Poker
        </Typography>

        <Typography
          variant="h5"
          color="text.secondary"
          paragraph
          sx={{ mb: 4 }}
        >
          Estimativas colaborativas para equipes ágeis em tempo real
        </Typography>

        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            size="large"
            component={Link}
            href="/auth/signup"
          >
            Criar Conta
          </Button>
          <Button
            variant="outlined"
            size="large"
            component={Link}
            href="/auth/signin"
          >
            Entrar
          </Button>
        </Stack>

        <Box sx={{ mt: 6 }}>
          <Typography variant="body1" color="text.secondary">
            Crie salas de planning poker, convide sua equipe e estime suas
            tarefas de forma colaborativa usando a sequência de Fibonacci.
          </Typography>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
