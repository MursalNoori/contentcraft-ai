
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  CssBaseline,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Switch,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
} from "@mui/material";

import type { SelectChangeEvent } from "@mui/material/Select";

import {
  AutoAwesome,
  ArticleOutlined,
  ContentCopy,
  Download,
  EditOutlined,
  Favorite,
  FavoriteBorder,
  History,
  Home,
  InfoOutlined,
  LightMode,
  DarkMode,
  MenuBook,
  Refresh,
  Settings,
  DeleteOutline,
  DescriptionOutlined,
  RocketLaunch,
  CheckCircleOutline,
} from "@mui/icons-material";

const DRAWER_WIDTH = 250;

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

type ContentType =
  | "Blog Post"
  | "Essay"
  | "Social Media Post"
  | "Product Description";

type Tone =
  | "Professional"
  | "Friendly"
  | "Persuasive"
  | "Academic"
  | "Creative";

type Length = "Short" | "Medium" | "Long";

type Audience =
  | "Beginners"
  | "Students"
  | "Professionals"
  | "General Readers";

type Page =
  | "Home"
  | "Templates"
  | "History"
  | "Favorites"
  | "Settings"
  | "About";

interface ContentItem {
  id: string;
  topic: string;
  content: string;
  content_type: ContentType;
  tone: Tone;
  length: Length;
  audience: Audience;
  createdAt: string;
  favorite: boolean;
}

interface Template {
  title: string;
  description: string;
  topic: string;
  contentType: ContentType;
  tone: Tone;
  length: Length;
  audience: Audience;
}

const templates: Template[] = [
  {
    title: "Technology Blog",
    description: "Create an informative technology blog article.",
    topic: "The latest trends in artificial intelligence",
    contentType: "Blog Post",
    tone: "Professional",
    length: "Long",
    audience: "General Readers",
  },
  {
    title: "Educational Essay",
    description: "Write a structured educational essay.",
    topic: "The importance of education in modern society",
    contentType: "Essay",
    tone: "Academic",
    length: "Medium",
    audience: "Students",
  },
  {
    title: "Social Media Campaign",
    description: "Create engaging social media content.",
    topic: "Why businesses should embrace digital transformation",
    contentType: "Social Media Post",
    tone: "Friendly",
    length: "Short",
    audience: "Professionals",
  },
  {
    title: "Product Marketing",
    description: "Write persuasive product descriptions.",
    topic: "An innovative AI-powered productivity application",
    contentType: "Product Description",
    tone: "Persuasive",
    length: "Medium",
    audience: "General Readers",
  },
];

const navigation: {
  label: Page;
  icon: React.ReactNode;
}[] = [
  { label: "Home", icon: <Home /> },
  { label: "Templates", icon: <MenuBook /> },
  { label: "History", icon: <History /> },
  { label: "Favorites", icon: <Favorite /> },
  { label: "Settings", icon: <Settings /> },
  { label: "About", icon: <InfoOutlined /> },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [darkMode, setDarkMode] = useState<boolean>(
    () => readStorage("contentcraft-theme", false)
  );

  const [activePage, setActivePage] = useState<Page>("Home");

  const [topic, setTopic] = useState("");
  const [contentType, setContentType] =
    useState<ContentType>("Blog Post");
  const [tone, setTone] = useState<Tone>("Professional");
  const [length, setLength] = useState<Length>("Medium");
  const [audience, setAudience] =
    useState<Audience>("General Readers");

  const [generatedContent, setGeneratedContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  const [history, setHistory] = useState<ContentItem[]>(
    () => readStorage("contentcraft-history", [])
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: {
            main: "#2563EB",
            dark: "#0B1F46",
            light: "#60A5FA",
          },
          secondary: {
            main: "#0B1F46",
          },
          background: {
            default: darkMode ? "#071426" : "#F5F7FC",
            paper: darkMode ? "#10213A" : "#FFFFFF",
          },
        },
        typography: {
          fontFamily: '"DM Sans", "Roboto", sans-serif',
          h4: { fontWeight: 800 },
          h5: { fontWeight: 750 },
          h6: { fontWeight: 700 },
          button: {
            textTransform: "none",
            fontWeight: 700,
          },
        },
        shape: {
          borderRadius: 14,
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                border: darkMode
                  ? "1px solid #243A59"
                  : "1px solid #E0E7F5",
                boxShadow: darkMode
                  ? "none"
                  : "0 5px 20px rgba(11,31,70,0.04)",
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 10,
                padding: "10px 18px",
              },
            },
          },
        },
      }),
    [darkMode]
  );

  useEffect(() => {
    localStorage.setItem("contentcraft-theme", JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("contentcraft-history", JSON.stringify(history));
  }, [history]);

  const favoriteItems = history.filter((item) => item.favorite);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic before generating content.");
      return;
    }

    setLoading(true);
    setError("");
    setGeneratedContent("");

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: topic.trim(),
          content_type: contentType,
          tone,
          length,
          audience,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate content. Please try again."
        );
      }

      if (!data.content) {
        throw new Error("The AI service returned an empty response.");
      }

      setGeneratedContent(data.content);

      const newItem: ContentItem = {
        id: `${Date.now()}`,
        topic: topic.trim(),
        content: data.content,
        content_type: contentType,
        tone,
        length,
        audience,
        createdAt: new Date().toISOString(),
        favorite: false,
      };

      setHistory((previous) => [newItem, ...previous]);
      setNotification("Your content has been generated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI service is currently unavailable. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedContent) return;

    try {
      await navigator.clipboard.writeText(generatedContent);
      setNotification("Content copied to clipboard!");
    } catch {
      setError("Unable to copy content. Please select and copy it manually.");
    }
  };

  const handleDownload = () => {
    if (!generatedContent) return;

    const blob = new Blob([generatedContent], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "contentcraft-ai-content.txt";
    link.click();

    URL.revokeObjectURL(url);
    setNotification("Your content has been downloaded!");
  };

  const handleReset = () => {
    setTopic("");
    setGeneratedContent("");
    setError("");
  };

  const openHistoryItem = (item: ContentItem) => {
    setTopic(item.topic);
    setContentType(item.content_type);
    setTone(item.tone);
    setLength(item.length);
    setAudience(item.audience);
    setGeneratedContent(item.content);
    setActivePage("Home");
  };

  const toggleFavorite = (id: string) => {
    setHistory((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, favorite: !item.favorite }
          : item
      )
    );
  };

  const deleteHistoryItem = (id: string) => {
    setHistory((previous) =>
      previous.filter((item) => item.id !== id)
    );
    setNotification("Content removed from history.");
  };

  const applyTemplate = (template: Template) => {
    setTopic(template.topic);
    setContentType(template.contentType);
    setTone(template.tone);
    setLength(template.length);
    setAudience(template.audience);
    setGeneratedContent("");
    setActivePage("Home");
    setNotification(`${template.title} template selected.`);
  };

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#0B1F46",
        color: "#FFFFFF",
        p: 2,
      }}
    >
      <Box
        sx={{
          textAlign: "center",
          py: 2.5,
          mb: 2,
        }}
      >
        <Box
          component="img"
          src="/nex-ora-mark.png"
          alt="NEX ORA Logo"
          sx={{
            width: 92,
            height: 92,
            objectFit: "contain",
            mb: 1,
          }}
        />

        <Typography
          variant="h5"
          fontWeight={900}
          sx={{ color: "#FFFFFF", letterSpacing: 1 }}
        >
          NEX <Box component="span" sx={{ color: "#60A5FA" }}>ORA</Box>
        </Typography>

        <Typography
          variant="caption"
          sx={{ color: "#C4D7F5", letterSpacing: 1 }}
        >
          BUILDING WHAT'S NEXT
        </Typography>
      </Box>

      <Divider sx={{ borderColor: "#29446C", mb: 2 }} />

      <Stack spacing={1}>
        {navigation.map((item) => {
          const selected = activePage === item.label;

          return (
            <Button
              key={item.label}
              fullWidth
              onClick={() => {
                setActivePage(item.label);
                setMobileOpen(false);
              }}
              startIcon={item.icon}
              sx={{
                justifyContent: "flex-start",
                px: 2,
                py: 1.4,
                color: selected ? "#FFFFFF" : "#D5E2F6",
                bgcolor: selected ? "#2563EB" : "transparent",
                "&:hover": {
                  bgcolor: selected ? "#1D4ED8" : "#17365F",
                },
              }}
            >
              {item.label}
            </Button>
          );
        })}
      </Stack>

      <Box sx={{ flexGrow: 1 }} />

      <Card
        sx={{
          bgcolor: "#102F60",
          color: "#FFFFFF",
          border: "1px solid #24549A",
          backgroundImage:
            "linear-gradient(145deg, #123A77, #0B1F46)",
        }}
      >
        <CardContent sx={{ textAlign: "center", p: 2 }}>
          <RocketLaunch sx={{ fontSize: 34, color: "#60A5FA" }} />

          <Typography fontWeight={800} sx={{ mt: 1 }}>
            Create Smarter.
            <br />
            Write Better.
          </Typography>

          <Typography variant="caption" sx={{ color: "#C4D7F5" }}>
            Powered by NEX ORA
          </Typography>
        </CardContent>
      </Card>

      <Typography
        variant="caption"
        textAlign="center"
        sx={{ color: "#AFC5E8", mt: 2 }}
      >
        © 2026 NEX ORA
      </Typography>
    </Box>
  );

  const renderHome = () => (
    <Stack spacing={3}>
      <Box
        sx={{
          borderRadius: 4,
          p: { xs: 3, md: 4 },
          color: "#FFFFFF",
          background:
            "linear-gradient(115deg, #0B1F46 0%, #123D83 55%, #2563EB 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "relative", zIndex: 1, maxWidth: 700 }}>
          <Chip
            label="AI-POWERED CONTENT CREATION"
            size="small"
            sx={{
              mb: 2,
              bgcolor: "rgba(255,255,255,0.14)",
              color: "#FFFFFF",
              fontWeight: 700,
            }}
          />

          <Typography
            variant="h4"
            sx={{ fontSize: { xs: 26, md: 34 }, mb: 1 }}
          >
            Turn Your Ideas into Amazing Content
          </Typography>

          <Typography sx={{ color: "#D9E8FF", fontSize: 16 }}>
            Generate high-quality content with the power of Generative AI.
          </Typography>
        </Box>

        <AutoAwesome
          sx={{
            position: "absolute",
            right: { xs: -15, md: 50 },
            bottom: -35,
            fontSize: { xs: 130, md: 190 },
            color: "rgba(255,255,255,0.10)",
          }}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "minmax(320px, 0.9fr) minmax(350px, 1.25fr)",
          },
          gap: 2.5,
          alignItems: "stretch",
        }}
      >
        <Card>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              mb={3}
            >
              <Avatar sx={{ bgcolor: "primary.main" }}>
                <EditOutlined />
              </Avatar>

              <Box>
                <Typography variant="h6">Content Settings</Typography>
                <Typography variant="body2" color="text.secondary">
                  Configure your content preferences
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={2.3}>
              <TextField
                label="Topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter your content topic..."
                required
                fullWidth
                multiline
                minRows={2}
                inputProps={{ maxLength: 2000 }}
                helperText={`${topic.length}/2000`}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 2,
                }}
              >
                <FormControl fullWidth size="small">
                  <InputLabel>Content Type</InputLabel>
                  <Select
                    label="Content Type"
                    value={contentType}
                    onChange={(e: SelectChangeEvent) =>
                      setContentType(e.target.value as ContentType)
                    }
                  >
                    <MenuItem value="Blog Post">Blog Post</MenuItem>
                    <MenuItem value="Essay">Essay</MenuItem>
                    <MenuItem value="Social Media Post">
                      Social Media Post
                    </MenuItem>
                    <MenuItem value="Product Description">
                      Product Description
                    </MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small">
                  <InputLabel>Writing Tone</InputLabel>
                  <Select
                    label="Writing Tone"
                    value={tone}
                    onChange={(e: SelectChangeEvent) =>
                      setTone(e.target.value as Tone)
                    }
                  >
                    <MenuItem value="Professional">Professional</MenuItem>
                    <MenuItem value="Friendly">Friendly</MenuItem>
                    <MenuItem value="Persuasive">Persuasive</MenuItem>
                    <MenuItem value="Academic">Academic</MenuItem>
                    <MenuItem value="Creative">Creative</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small">
                  <InputLabel>Content Length</InputLabel>
                  <Select
                    label="Content Length"
                    value={length}
                    onChange={(e: SelectChangeEvent) =>
                      setLength(e.target.value as Length)
                    }
                  >
                    <MenuItem value="Short">Short</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="Long">Long</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth size="small">
                  <InputLabel>Target Audience</InputLabel>
                  <Select
                    label="Target Audience"
                    value={audience}
                    onChange={(e: SelectChangeEvent) =>
                      setAudience(e.target.value as Audience)
                    }
                  >
                    <MenuItem value="Beginners">Beginners</MenuItem>
                    <MenuItem value="Students">Students</MenuItem>
                    <MenuItem value="Professionals">Professionals</MenuItem>
                    <MenuItem value="General Readers">
                      General Readers
                    </MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {error && (
                <Alert severity="error" onClose={() => setError("")}>
                  {error}
                </Alert>
              )}

              <Stack direction="row" spacing={1.5}>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleReset}
                  startIcon={<Refresh />}
                >
                  Reset
                </Button>

                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  startIcon={
                    loading ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <AutoAwesome />
                    )
                  }
                >
                  {loading ? "Generating..." : "Generate Content"}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ minHeight: 450 }}>
          <CardContent
            sx={{
              p: { xs: 2, md: 3 },
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              flexWrap="wrap"
              gap={1}
              mb={2.5}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ bgcolor: "primary.main" }}>
                  <ArticleOutlined />
                </Avatar>

                <Box>
                  <Typography variant="h6">Generated Content</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Your AI-generated content appears here
                  </Typography>
                </Box>
              </Stack>

              {generatedContent && (
                <Stack direction="row" spacing={1}>
                  <Tooltip title="Copy content">
                    <IconButton
                      color="primary"
                      onClick={handleCopy}
                    >
                      <ContentCopy />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Download content">
                    <IconButton
                      color="primary"
                      onClick={handleDownload}
                    >
                      <Download />
                    </IconButton>
                  </Tooltip>
                </Stack>
              )}
            </Stack>

            {loading ? (
              <Box
                sx={{
                  flexGrow: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 2,
                  minHeight: 300,
                }}
              >
                <CircularProgress size={45} />
                <Typography fontWeight={700}>
                  Creating your content...
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Please wait while AI works on your request.
                </Typography>
              </Box>
            ) : generatedContent ? (
              <Box
                sx={{
                  flexGrow: 1,
                  bgcolor: "background.default",
                  borderRadius: 3,
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.85,
                    overflowWrap: "anywhere",
                  }}
                >
                  {generatedContent}
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  flexGrow: 1,
                  minHeight: 300,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  p: 3,
                  bgcolor: "background.default",
                  borderRadius: 3,
                }}
              >
                <AutoAwesome
                  sx={{ fontSize: 65, color: "primary.light", mb: 2 }}
                />

                <Typography variant="h6" mb={1}>
                  Ready to Create Amazing Content?
                </Typography>

                <Typography color="text.secondary">
                  Enter a topic and click Generate Content to get started.
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            gap={2}
          >
            <Box>
              <Typography fontWeight={800}>
                Your content, powered by AI
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Create, customize and save your writing in one place.
              </Typography>
            </Box>

            <Chip
              icon={<CheckCircleOutline />}
              label="AI Writer Ready"
              color="success"
              variant="outlined"
            />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );

  const renderTemplates = () => (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5">Writing Templates</Typography>
        <Typography color="text.secondary">
          Start faster with a ready-made content template.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
          },
          gap: 2,
        }}
      >
        {templates.map((template) => (
          <Card key={template.title}>
            <CardContent>
              <Avatar sx={{ bgcolor: "primary.main", mb: 2 }}>
                <DescriptionOutlined />
              </Avatar>

              <Typography variant="h6" mb={1}>
                {template.title}
              </Typography>

              <Typography color="text.secondary" mb={2}>
                {template.description}
              </Typography>

              <Stack
                direction="row"
                flexWrap="wrap"
                gap={1}
                mb={2}
              >
                <Chip size="small" label={template.contentType} />
                <Chip size="small" label={template.tone} />
              </Stack>

              <Button
                variant="contained"
                fullWidth
                onClick={() => applyTemplate(template)}
              >
                Use Template
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Stack>
  );

  const renderContentList = (items: ContentItem[]) => (
    <Stack spacing={2}>
      {items.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: "center", py: 6 }}>
            <History
              sx={{ fontSize: 55, color: "text.secondary", mb: 1 }}
            />
            <Typography variant="h6">No content found</Typography>
            <Typography color="text.secondary">
              Your generated content will appear here.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item.id}>
            <CardContent>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                gap={2}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h6" noWrap>
                    {item.topic}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {new Date(item.createdAt).toLocaleString()}
                  </Typography>

                  <Stack
                    direction="row"
                    flexWrap="wrap"
                    gap={1}
                    mt={1}
                  >
                    <Chip size="small" label={item.content_type} />
                    <Chip size="small" label={item.tone} />
                    <Chip size="small" label={item.length} />
                  </Stack>
                </Box>

                <Stack direction="row" alignItems="center">
                  <Tooltip title="Open content">
                    <IconButton
                      color="primary"
                      onClick={() => openHistoryItem(item)}
                    >
                      <EditOutlined />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Favorite">
                    <IconButton
                      color={item.favorite ? "error" : "default"}
                      onClick={() => toggleFavorite(item.id)}
                    >
                      {item.favorite ? <Favorite /> : <FavoriteBorder />}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Delete">
                    <IconButton
                      color="error"
                      onClick={() => deleteHistoryItem(item.id)}
                    >
                      <DeleteOutline />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))
      )}
    </Stack>
  );

  const renderSettings = () => (
    <Card>
      <CardContent>
        <Typography variant="h5" mb={1}>
          Settings
        </Typography>

        <Typography color="text.secondary" mb={3}>
          Customize your ContentCraft AI experience.
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Box>
            <Typography fontWeight={700}>Dark Mode</Typography>
            <Typography variant="body2" color="text.secondary">
              Switch between light and dark appearance.
            </Typography>
          </Box>

          <Switch
            checked={darkMode}
            onChange={(e) => setDarkMode(e.target.checked)}
          />
        </Stack>
      </CardContent>
    </Card>
  );

  const renderAbout = () => (
    <Card>
      <CardContent sx={{ p: { xs: 3, md: 5 }, textAlign: "center" }}>
        <Box
          component="img"
          src="/nex-ora-mark.png"
          alt="NEX ORA"
          sx={{ width: 110, height: 110, objectFit: "contain", mb: 2 }}
        />

        <Typography variant="h4" mb={1}>
          ContentCraft AI
        </Typography>

        <Typography color="text.secondary" mb={3}>
          An AI-powered content creation platform built to make writing
          smarter, faster and more accessible.
        </Typography>

        <Chip label="Powered by NEX ORA" color="primary" />

        <Typography color="text.secondary" sx={{ mt: 3 }}>
          Built with React, TypeScript, Material UI, Python, FastAPI
          and Google Gemini.
        </Typography>

        <Typography variant="body2" sx={{ mt: 4 }}>
          © 2026 NEX ORA. All rights reserved.
        </Typography>
      </CardContent>
    </Card>
  );

  const pageTitle = activePage;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Box
          component="nav"
          sx={{
            width: { md: DRAWER_WIDTH },
            flexShrink: { md: 0 },
          }}
        >
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: "block", md: "none" },
              "& .MuiDrawer-paper": {
                width: DRAWER_WIDTH,
                border: 0,
              },
            }}
          >
            {drawerContent}
          </Drawer>

          <Drawer
            variant="permanent"
            open
            sx={{
              display: { xs: "none", md: "block" },
              "& .MuiDrawer-paper": {
                width: DRAWER_WIDTH,
                boxSizing: "border-box",
                border: 0,
              },
            }}
          >
            {drawerContent}
          </Drawer>
        </Box>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <AppBar
            position="sticky"
            color="inherit"
            elevation={0}
            sx={{
              bgcolor: "background.paper",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Toolbar sx={{ gap: 2 }}>
              <IconButton
                onClick={() => setMobileOpen(true)}
                sx={{ display: { md: "none" } }}
              >
                <Home />
              </IconButton>

              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6">
                  {pageTitle}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: { xs: "none", sm: "block" } }}
                >
                  ContentCraft AI — Powered by NEX ORA
                </Typography>
              </Box>

              <Tooltip title={darkMode ? "Light mode" : "Dark mode"}>
                <IconButton
                  color="primary"
                  onClick={() => setDarkMode((value) => !value)}
                >
                  {darkMode ? <LightMode /> : <DarkMode />}
                </IconButton>
              </Tooltip>

              <Avatar
                sx={{
                  bgcolor: "#0B1F46",
                  width: 36,
                  height: 36,
                  fontSize: 14,
                }}
              >
                N
              </Avatar>

              <Typography
                variant="body2"
                fontWeight={700}
                sx={{ display: { xs: "none", sm: "block" } }}
              >
                NEX ORA
              </Typography>
            </Toolbar>
          </AppBar>

          <Box
            sx={{
              p: { xs: 2, md: 3 },
              flexGrow: 1,
              width: "100%",
              maxWidth: 1700,
              mx: "auto",
            }}
          >
            {activePage === "Home" && renderHome()}

            {activePage === "Templates" && renderTemplates()}

            {activePage === "History" &&
              renderContentList(history)}

            {activePage === "Favorites" &&
              renderContentList(favoriteItems)}

            {activePage === "Settings" && renderSettings()}

            {activePage === "About" && renderAbout()}
          </Box>

          <Box
            component="footer"
            sx={{
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              px: 3,
              py: 2,
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              © 2026 <Box component="span" sx={{ color: "primary.main", fontWeight: 800 }}>NEX ORA</Box>.
              All rights reserved.
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Built with React + Python · Powered by AI
            </Typography>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3500}
        onClose={() => setNotification("")}
        message={notification}
      />
    </ThemeProvider>
  );
}

export default App;
