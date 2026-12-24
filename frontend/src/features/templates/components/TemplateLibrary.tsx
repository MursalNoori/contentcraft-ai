import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AutoAwesome, Favorite, Search, Tune } from "@mui/icons-material";
import { templates, templateCategories } from "../data/templates";
import type { Template, TemplateCategory } from "../types";
import TemplateCard from "./TemplateCard";
import TemplatePreviewDialog from "./TemplatePreviewDialog";

const FAVORITES_STORAGE_KEY = "contentcraft-template-favorites";

function readFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const value: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

interface TemplateLibraryProps {
  onUseTemplate: (template: Template) => void;
}

export default function TemplateLibrary({ onUseTemplate }: TemplateLibraryProps) {
  const [category, setCategory] = useState<"All" | TemplateCategory | "Favorites">("All");
  const [search, setSearch] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavoriteIds);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const toggleFavorite = (templateId: string) => {
    setFavoriteIds((previous) => {
      const next = previous.includes(templateId)
        ? previous.filter((id) => id !== templateId)
        : [...previous, templateId];
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // The current session still works if browser storage is unavailable.
      }
      return next;
    });
  };

  const matches = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return templates.filter((template) => {
      const matchesCategory =
        category === "All" ||
        (category === "Favorites"
          ? favoriteIds.includes(template.id)
          : template.category === category);
      const matchesSearch =
        !normalizedSearch ||
        [template.title, template.description, template.topic, template.category]
          .some((value) => value.toLowerCase().includes(normalizedSearch));
      return matchesCategory && matchesSearch;
    });
  }, [category, search, favoriteIds]);

  const featured = useMemo(
    () => templates.filter((template) => template.featured).slice(0, 4),
    []
  );

  const showFeatured = category === "All" && !search.trim();

  const useSelectedTemplate = (template: Template) => {
    setPreviewTemplate(null);
    onUseTemplate(template);
  };

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 4,
          color: "#fff",
          background: "linear-gradient(115deg, #0B1F46 0%, #123D83 58%, #2563EB 100%)",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
          <AutoAwesome />
          <Typography variant="overline" fontWeight={800} letterSpacing={1}>
            CONTENT STARTER LIBRARY
          </Typography>
        </Stack>
        <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: 25, md: 32 } }}>
          Professional Writing Templates
        </Typography>
        <Typography sx={{ mt: 1, color: "#D9E8FF", maxWidth: 720 }}>
          Choose a proven starting point, preview its prompt and settings, then customize it in AI Writer.
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Chip label={`${templates.length} templates`} sx={{ color: "#fff", bgcolor: "rgba(255,255,255,.14)" }} />
          <Chip label={`${favoriteIds.length} saved`} sx={{ color: "#fff", bgcolor: "rgba(255,255,255,.14)" }} />
        </Stack>
      </Box>

      {showFeatured && (
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
            <AutoAwesome color="primary" />
            <Typography variant="h6" fontWeight={800}>Featured templates</Typography>
          </Stack>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }, gap: 2 }}>
            {featured.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isFavorite={favoriteIds.includes(template.id)}
                onPreview={setPreviewTemplate}
                onToggleFavorite={toggleFavorite}
                onUseTemplate={useSelectedTemplate}
              />
            ))}
          </Box>
        </Box>
      )}

      <Box>
        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems={{ xs: "stretch", md: "center" }}
          justifyContent="space-between"
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="h6" fontWeight={800}>Explore all templates</Typography>
            <Typography variant="body2" color="text.secondary">
              {matches.length} {matches.length === 1 ? "template" : "templates"} found
            </Typography>
          </Box>
          <TextField
            size="small"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search templates..."
            sx={{ width: { xs: "100%", md: 320 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Stack>

        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2.5 }}>
          {templateCategories.map((item) => {
            const selected = category === item;
            return (
              <Button
                key={item}
                size="small"
                variant={selected ? "contained" : "outlined"}
                startIcon={item === "Favorites" ? <Favorite /> : undefined}
                onClick={() => setCategory(item as typeof category)}
                sx={{ borderRadius: 5 }}
              >
                {item}
              </Button>
            );
          })}
        </Stack>

        {matches.length > 0 ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            {matches.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isFavorite={favoriteIds.includes(template.id)}
                onPreview={setPreviewTemplate}
                onToggleFavorite={toggleFavorite}
                onUseTemplate={useSelectedTemplate}
              />
            ))}
          </Box>
        ) : (
          <Box sx={{ textAlign: "center", py: 7, px: 2, border: "1px dashed", borderColor: "divider", borderRadius: 3 }}>
            <Tune sx={{ fontSize: 42, color: "text.secondary", mb: 1 }} />
            <Typography fontWeight={800}>No templates found</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Try another search or choose a different category.
            </Typography>
            <Button sx={{ mt: 2 }} onClick={() => { setSearch(""); setCategory("All"); }}>
              Clear filters
            </Button>
          </Box>
        )}
      </Box>

      <TemplatePreviewDialog
        template={previewTemplate}
        open={Boolean(previewTemplate)}
        isFavorite={previewTemplate ? favoriteIds.includes(previewTemplate.id) : false}
        onClose={() => setPreviewTemplate(null)}
        onToggleFavorite={toggleFavorite}
        onUseTemplate={useSelectedTemplate}
      />
    </Stack>
  );
}
