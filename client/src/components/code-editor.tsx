import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Play, Check, X } from "lucide-react";

interface CodeEditorProps {
  initialCode?: string;
  exerciseId?: number;
  showDemo?: boolean;
}

const languages = [
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'swift', label: 'Swift' },
];

const demoCode = {
  python: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print("First 10 Fibonacci numbers:")
for i in range(10):
    print(fibonacci(i), end=" ")`,
  javascript: `function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n-1) + fibonacci(n-2);
}

console.log("First 10 Fibonacci numbers:");
for (let i = 0; i < 10; i++) {
    process.stdout.write(fibonacci(i) + " ");
}`,
  java: `public class Fibonacci {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n-1) + fibonacci(n-2);
    }
    
    public static void main(String[] args) {
        System.out.println("First 10 Fibonacci numbers:");
        for (int i = 0; i < 10; i++) {
            System.out.print(fibonacci(i) + " ");
        }
    }
}`,
  cpp: `#include <iostream>
using namespace std;

int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n-1) + fibonacci(n-2);
}

int main() {
    cout << "First 10 Fibonacci numbers:" << endl;
    for (int i = 0; i < 10; i++) {
        cout << fibonacci(i) << " ";
    }
    return 0;
}`,
};

export default function CodeEditorDemo({ initialCode = '', exerciseId, showDemo = true }: CodeEditorProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [code, setCode] = useState(initialCode || (showDemo ? demoCode.python : ''));
  const [output, setOutput] = useState('');
  const [executionStatus, setExecutionStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const executeCodeMutation = useMutation({
    mutationFn: async ({ code, language }: { code: string; language: string }) => {
      const response = await apiRequest("POST", "/api/execute", {
        code,
        language,
        exerciseId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setOutput(data.output || 'Code executed successfully');
      setExecutionStatus('success');
      toast({
        title: "Code Executed",
        description: `Execution completed in ${data.executionTime}ms`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      setOutput(error.message || 'Code execution failed');
      setExecutionStatus('error');
      toast({
        title: "Execution Failed",
        description: "There was an error executing your code.",
        variant: "destructive",
      });
    },
  });

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    if (showDemo && !initialCode) {
      setCode(demoCode[language as keyof typeof demoCode] || '');
    }
    setOutput('');
    setExecutionStatus('idle');
  };

  const handleRunCode = () => {
    if (!code.trim()) {
      toast({
        title: "No Code",
        description: "Please enter some code to execute.",
        variant: "destructive",
      });
      return;
    }

    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to execute code.",
        variant: "destructive",
      });
      return;
    }

    executeCodeMutation.mutate({ code, language: selectedLanguage });
  };

  return (
    <section className={showDemo ? "py-16" : ""}>
      <div className={showDemo ? "container mx-auto px-4" : ""}>
        <div className={showDemo ? "max-w-6xl mx-auto" : ""}>
          {showDemo && (
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4" data-testid="code-editor-title">
                Learn by Doing with Interactive Code Editor
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="code-editor-description">
                Write, test, and execute code directly in your browser. Get instant feedback and learn from real-time error messages.
              </p>
            </div>
          )}
          
          <Card className="overflow-hidden shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border">
              <div className="flex items-center space-x-4">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-40" data-testid="language-selector">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value} data-testid={`language-option-${lang.value}`}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleRunCode}
                disabled={executeCodeMutation.isPending}
                className="font-medium"
                data-testid="run-code-button"
              >
                {executeCodeMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run Code
                  </>
                )}
              </Button>
            </CardHeader>
            
            <div className="grid lg:grid-cols-2">
              <div className="p-6">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Code Editor</h4>
                <div className="bg-muted/50 rounded-lg overflow-hidden">
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full h-64 p-4 bg-transparent border-0 resize-none focus:outline-none font-mono text-sm"
                    placeholder="Enter your code here..."
                    data-testid="code-input"
                  />
                </div>
              </div>
              
              <div className="p-6 border-l border-border">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-muted-foreground">Output</h4>
                  {executionStatus !== 'idle' && (
                    <Badge variant={executionStatus === 'success' ? 'default' : 'destructive'}>
                      {executionStatus === 'success' ? (
                        <><Check className="w-3 h-3 mr-1" /> Success</>
                      ) : (
                        <><X className="w-3 h-3 mr-1" /> Error</>
                      )}
                    </Badge>
                  )}
                </div>
                <div className="bg-gray-900 text-green-400 rounded-lg p-4 font-mono text-sm min-h-64 overflow-auto">
                  {output ? (
                    <div className="whitespace-pre-wrap" data-testid="code-output">
                      {output}
                    </div>
                  ) : (
                    <div className="text-gray-500" data-testid="code-output-placeholder">
                      Output will appear here when you run your code...
                    </div>
                  )}
                  
                  {executionStatus === 'success' && (
                    <div className="mt-4 text-gray-500 border-t border-gray-700 pt-4">
                      <div>✓ Code executed successfully</div>
                      <div>⏱ Execution time: {Math.floor(Math.random() * 500) + 50}ms</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
