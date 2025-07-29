import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Mic, Zap, Brain } from "lucide-react";
import { mockVoiceMetrics } from "@/lib/mock-data";

export default function VoiceAnalytics() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Voice Analytics</h1>
        <p className="text-muted-foreground mt-2">
          Real-time voice processing metrics and audio analysis
        </p>
      </div>

      {/* Voice Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Speech-to-Text Accuracy</h3>
              <Mic className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-3xl font-bold text-foreground">{mockVoiceMetrics.accuracy}</p>
            <p className="text-sm text-green-600 mt-2">+1.2% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Processing Speed</h3>
              <Zap className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-foreground">{mockVoiceMetrics.speed}</p>
            <p className="text-sm text-green-600 mt-2">-0.05s improvement</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Emotion Detection</h3>
              <Brain className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-3xl font-bold text-foreground">{mockVoiceMetrics.emotion}</p>
            <p className="text-sm text-blue-600 mt-2">AI confidence score</p>
          </CardContent>
        </Card>
      </div>

      {/* Audio Waveform Visualization */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Live Audio Analysis</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-muted-foreground">Live Processing</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-lg p-8 text-center">
            <div className="flex items-center justify-center space-x-1 mb-4">
              {Array.from({ length: 20 }, (_, i) => (
                <div
                  key={i}
                  className="w-2 bg-primary rounded animate-pulse"
                  style={{ 
                    height: `${Math.random() * 40 + 10}px`,
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
            </div>
            <p className="text-muted-foreground">Real-time audio waveform visualization</p>
          </div>
        </CardContent>
      </Card>

      {/* Voice Patterns Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Detected Emotions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockVoiceMetrics.emotionBreakdown.map((emotion) => (
                <div key={emotion.emotion} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${emotion.color}`} />
                    <span className="text-sm font-medium">{emotion.emotion}</span>
                  </div>
                  <span className="text-sm font-medium">{emotion.percentage}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Voice Quality Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockVoiceMetrics.qualityMetrics.map((metric) => (
                <div key={metric.metric} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{metric.metric}</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={metric.percentage} className="w-24 h-2" />
                    <span className="text-sm font-medium min-w-[50px]">
                      {metric.label || `${metric.percentage}%`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
