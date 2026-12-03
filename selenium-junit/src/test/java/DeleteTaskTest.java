import org.junit.jupiter.api.*;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;

class DeleteTaskTest {

    private static final String BASE_URL = System.getProperty("baseUrl", "http://localhost:4200");
    private static final HttpClient HTTP = HttpClient.newHttpClient();

    private WebDriver driver;
    private WebDriverWait wait;
    private String taskId;
    private String taskTitle;

    @BeforeEach
    void setUp() throws Exception {
        taskTitle = "Task to be deleted " + System.currentTimeMillis();
        HttpResponse<String> response = HTTP.send(
            HttpRequest.newBuilder(URI.create(BASE_URL + "/api/v1/tasks"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"title\":\"" + taskTitle + "\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString());
        assertEquals(201, response.statusCode());
        Matcher matcher = Pattern.compile("\"id\":(\\d+)").matcher(response.body());
        assertTrue(matcher.find(), "Created task should have an ID");
        taskId = matcher.group(1);
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--window-size=1920,1080");
        if (!"false".equalsIgnoreCase(System.getProperty("headless"))) {
            options.addArguments("--headless=new");
        }
        if (Boolean.getBoolean("noSandbox")) {
            options.addArguments("--no-sandbox");
        }
        driver = new ChromeDriver(options);
        wait = new WebDriverWait(driver, Duration.ofSeconds(30));
        driver.get(BASE_URL + "/tasks");
    }

    @Test
    @DisplayName("Deleting a task removes it from the task list")
    void shouldDeleteTaskSuccessfully() {
        By taskSelector = By.cssSelector("[data-testid='task-card'][data-task-id='" + taskId + "']");
        WebElement taskElement = wait.until(ExpectedConditions.visibilityOfElementLocated(taskSelector));
        assertTrue(taskElement.getText().contains(taskTitle));
        taskElement.findElement(By.cssSelector("[data-testid='delete-task-btn']")).click();
        wait.until(ExpectedConditions.elementToBeClickable(
            By.cssSelector("[data-testid='confirm-delete-btn']"))).click();
        wait.until(ExpectedConditions.invisibilityOfElementLocated(taskSelector));
        assertTrue(driver.findElements(taskSelector).isEmpty(), "Deleted task must not be in the DOM");
    }

    @AfterEach
    void tearDown() throws Exception {
        if (driver != null) driver.quit();
        HTTP.send(HttpRequest.newBuilder(URI.create(BASE_URL + "/api/v1/tasks/" + taskId)).DELETE().build(),
            HttpResponse.BodyHandlers.discarding());
    }
}
