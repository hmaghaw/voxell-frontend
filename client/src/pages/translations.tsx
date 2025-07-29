import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Languages } from "lucide-react";

interface Translation {
  translation_id: number;
  phrase: string;
  language_code: string;
  translated_phrase: string;
  created_at: string;
  updated_at: string;
}

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
];

export default function TranslationsPage() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: translations, isLoading, error } = useQuery({
    queryKey: ['/api/translations', { language: selectedLanguage }],
    queryFn: async () => {
      const response = await fetch(`http://localhost:8000/api/translations?language=${selectedLanguage}`);
      if (!response.ok) throw new Error('Failed to fetch translations');
      return response.json();
    },
  });

  const filteredTranslations = translations?.data?.filter((translation: Translation) =>
    translation.phrase.toLowerCase().includes(searchTerm.toLowerCase()) ||
    translation.translated_phrase.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getLanguageInfo = (code: string) => {
    return languages.find(lang => lang.code === code) || { name: code, flag: '🌐' };
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading translations...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              Error loading translations: {error.message}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Languages className="w-8 h-8" />
            Language Translations
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage translations for your appointment system in multiple languages
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Translation
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter translations by language and search terms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <Input
                placeholder="Search phrases or translations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    <div className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Translations Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-2xl">{getLanguageInfo(selectedLanguage).flag}</span>
            {getLanguageInfo(selectedLanguage).name} Translations
          </CardTitle>
          <CardDescription>
            {filteredTranslations.length} translation{filteredTranslations.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Original Phrase</TableHead>
                  <TableHead>Translation</TableHead>
                  <TableHead>Language</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTranslations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No translations found for the selected criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTranslations.map((translation: Translation) => (
                    <TableRow key={translation.translation_id}>
                      <TableCell className="font-medium max-w-xs truncate">
                        {translation.phrase}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {translation.translated_phrase}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                          <span>{getLanguageInfo(translation.language_code).flag}</span>
                          <span>{translation.language_code.toUpperCase()}</span>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(translation.updated_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Language Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {languages.map((lang) => (
          <Card key={lang.code} className={`cursor-pointer transition-colors ${selectedLanguage === lang.code ? 'ring-2 ring-primary' : ''}`} onClick={() => setSelectedLanguage(lang.code)}>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl mb-2">{lang.flag}</div>
                <div className="font-semibold">{lang.name}</div>
                <div className="text-sm text-muted-foreground">
                  {translations?.data?.filter((t: Translation) => t.language_code === lang.code).length || 0} phrases
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}