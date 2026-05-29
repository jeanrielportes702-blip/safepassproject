package database;

import java.sql.Connection;
import java.sql.SQLException;

public class TestDB {
    public static void main(String[] args) {

        try (Connection conn = DBConnection.getConnection()) {

            if (conn != null) {
                System.out.println("System Ready for SafePass Java Backend");
            }

        } catch (SQLException e) {        }
    }
}