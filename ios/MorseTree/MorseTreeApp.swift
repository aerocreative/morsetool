import SwiftUI
import WebKit
import UniformTypeIdentifiers

// Morse Tree: the website's trainer bundled offline in a native shell.
// The web files are copied into the app's "web" folder at build time (see project.yml).

@main
struct MorseTreeApp: App {
    var body: some Scene {
        WindowGroup {
            TrainerView()
                .background(Color(uiColor: .systemBackground))
        }
    }
}

struct TrainerView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        // app://morse/... serves bundled files, so the page keeps a normal origin:
        // its security policy ('self') and saved settings work the same as on the website
        config.setURLSchemeHandler(context.coordinator, forURLScheme: "app")
        config.userContentController.add(context.coordinator, name: "haptic")
        config.mediaTypesRequiringUserActionForPlayback = []

        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.backgroundColor = .systemBackground
        web.allowsBackForwardNavigationGestures = true
        web.load(URLRequest(url: URL(string: "app://morse/index.html")!))
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKURLSchemeHandler, WKScriptMessageHandler, WKNavigationDelegate {
        private let root = Bundle.main.resourceURL!.appendingPathComponent("web", isDirectory: true)
        private let tap = UIImpactFeedbackGenerator(style: .light)
        private let thud = UIImpactFeedbackGenerator(style: .medium)

        // Serve files from the bundled web folder only.
        func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
            guard let url = task.request.url else { return }
            var path = url.path
            if path.isEmpty || path == "/" { path = "/index.html" }
            let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
            guard file.path.hasPrefix(root.standardizedFileURL.path + "/"),
                  let data = try? Data(contentsOf: file) else {
                task.didFailWithError(URLError(.fileDoesNotExist))
                return
            }
            let mime = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
            let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                           headerFields: ["Content-Type": mime, "Content-Length": "\(data.count)"])!
            task.didReceive(response)
            task.didReceive(data)
            task.didFinish()
        }

        func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}

        // The page posts "." or "-" when a symbol is keyed.
        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            if (message.body as? String) == "-" { thud.impactOccurred() } else { tap.impactOccurred() }
        }

        // Pages inside the app stay in the app; web links (GitHub, Monkeytype) open in Safari.
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url, url.scheme == "http" || url.scheme == "https" else {
                decisionHandler(.allow)
                return
            }
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
        }
    }
}
