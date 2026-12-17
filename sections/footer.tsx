import { config } from "@/lib/config";
import { Container } from "@/components/ui/primitives";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 py-10 sm:py-12">
      <Container className="text-center">
        <p className="text-sm font-medium text-muted-foreground">
          {config.footer.text} &copy; {new Date().getFullYear()}
        </p>
      </Container>
    </footer>
  );
}
